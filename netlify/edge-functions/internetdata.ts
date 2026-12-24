import type { Config, Context } from '@netlify/edge-functions';

import { createCore, type Lookup } from '@internetdata/internetdata/middleware';

import { cachedFetch, type Store } from '../../lib/cache.ts';
import { createClient, onceEach, resting } from '../../lib/client.ts';
import { isAllowed, parseSettings, type Settings } from '../../lib/config.ts';
import { RECORD_HEADER, headerValue, isRecordHeader, visitorRecord } from '../../lib/record.ts';
import { refusal } from '../../lib/refusal.ts';
import { judge } from '../../lib/rules.ts';

const USER_AGENT = 'internetdata-netlify/1.0.2';

export const config: Config = {
    path: '/*',
    // Folders a framework keeps for its own built files. Any other path is checked, since one that only looks like a
    // file, such as /blog/a.png, can be a page of yours.
    excludedPath: ['/_next/static/*', '/_astro/*', '/_nuxt/*', '/_app/immutable/*'],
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
    if (settings === undefined || lookUp === undefined || isAllowed(settings, context.ip, path)) {
        return undefined;
    }
    const lookup = await lookUp(context) ?? { blocked: false };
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

// Netlify's cache, which every copy of this function in a region shares until the site is deployed again. It keeps a
// response by its URL, so a key travels as one.
const region: Store = {
    get: async (key) => (await (await caches.open('internetdata')).match(`https://api.internetdata.io/${key}`))?.text(),
    set: async (key, value, ttlS) => {
        const response = new Response(value, { headers: { 'cache-control': `public, s-maxage=${ttlS}` } });
        await (await caches.open('internetdata')).put(`https://api.internetdata.io/${key}`, response);
    },
};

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
            const send = cachedFetch(region, settings.apiKey, settings.cacheTtl, resting(fetch), warn);
            const core = createCore<Context>({
                client: createClient(settings, USER_AGENT, 10_000, send), timeoutMs: settings.timeoutMs, retries: 0,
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
