import type { Config, Context } from '@netlify/edge-functions';

import { createCore, type Lookup } from '@internetdata/internetdata/middleware';

import { cachedFetch, type Store } from '../../lib/cache.ts';
import { createClient, onceEach, reconnecting, resting } from '../../lib/client.ts';
import { isAllowed, parseSettings, type Settings } from '../../lib/config.ts';
import { RECORD_HEADER, headerValue, isRecordHeader, visitorRecord } from '../../lib/record.ts';
import { refusal } from '../../lib/refusal.ts';
import { judge } from '../../lib/rules.ts';

const USER_AGENT = 'internetdata-netlify/1.0.15';

export const config: Config = {
    path: '/*',
    // No path is left out, not even a framework's folder of built files: on a site that answers every path with its page,
    // /_astro/x is that page.
    // Should Netlify be unable to run this at all, your site still answers, on the request as the visitor sent it.
    onError: 'bypass',
};

const warn = onceEach((message) => console.warn(message));

/** Looks the visitor up, refuses one your rules match, and hands the rest of your site what was found. */
export default async function internetdata(request: Request, context: Context): Promise<Response | undefined> {
    for (const name of [...request.headers.keys()].filter(isRecordHeader)) {
        request.headers.delete(name);
    }
    try {
        return await check(request, context);
    } catch (err) {
        // A failure of our own never takes your site down.
        console.error('[internetdata] letting a request through after an error:', err);
        return undefined;
    }
}

async function check(request: Request, context: Context): Promise<Response | undefined> {
    const { settings, lookUp } = runtime();
    const path = new URL(request.url).pathname;
    if (settings === undefined || lookUp === undefined
        || isAllowed(settings, context.ip, request.url, request.headers.keys())) {
        return undefined;
    }
    const lookup = await lookUp(context) ?? { blocked: false };
    if (writes.size > 0) {
        context.waitUntil(Promise.all(writes));
    }
    const verdict = judge(lookup, settings, warn);
    if (verdict.matched) {
        console.log(JSON.stringify({
            internetdata: settings.action, ip: lookup.ip, signals: verdict.signals, path: path,
        }));
        if (settings.action === 'block') {
            const refused = refusal(request.headers.get('accept'), lookup.ip, verdict.signals, settings.blockMessage);
            return new Response(refused.body, refused);
        }
    }
    if (settings.forward) {
        request.headers.set(RECORD_HEADER, headerValue(visitorRecord(lookup, verdict)));
    }
    return undefined;
}

// Answers on their way into the cache, which no visitor waits for.
const writes = new Set<Promise<void>>();

// Netlify's cache, which every copy of this function in a region shares until the site is deployed again. It keeps a
// response by its URL, so a key travels as one.
const region: Store = {
    get: async (key) => (await (await caches.open('internetdata')).match(`https://api.internetdata.io/${key}`))?.text(),
    set: (key, value, ttlS) => {
        const response = new Response(value, { headers: { 'cache-control': `public, s-maxage=${ttlS}` } });
        const write = caches.open('internetdata')
            .then((cache) => cache.put(`https://api.internetdata.io/${key}`, response))
            .catch((err: unknown) => warn(`could not write the cache: ${String(err)}`))
            .finally(() => writes.delete(write));
        writes.add(write);
        return Promise.resolve();
    },
};

// How long a copy of this function keeps an answer itself. It can have come from the region's cache near the end of its
// time, so a whole CACHE_TTL here would double it.
const OWN_TTL_S = 60;

interface Runtime {
    settings?: Settings;
    lookUp?: (context: Context) => Promise<Lookup | undefined>;
}

let kept: Runtime | undefined;

// Kept while this copy of the function lives, since the client holds the answers it has seen.
function runtime(): Runtime {
    if (kept === undefined) {
        const parsed = parseSettings(Netlify.env.toObject());
        if (parsed.ok) {
            const settings = parsed.settings;
            const send = cachedFetch(region, settings.apiKey, settings.cacheTtl, resting(reconnecting(fetch)), warn);
            const own = { ...settings, cacheTtl: Math.min(settings.cacheTtl, OWN_TTL_S) };
            const core = createCore<Context>({
                client: createClient(own, USER_AGENT, 10_000, send), timeoutMs: settings.timeoutMs, retries: 0,
                failClosed: settings.failClosed,
            }, (context) => context.ip);
            kept = { settings: settings, lookUp: (context) => core.evaluate(context) };
        } else {
            warn(`checking no one until these are fixed: ${parsed.problems.join('; ')}`);
            kept = {};
        }
    }
    return kept;
}
