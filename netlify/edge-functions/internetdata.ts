import type { Config, Context } from '@netlify/edge-functions';

import { createCore, type Core } from '@internetdata/internetdata/middleware';

import { cachedFetch, type Store } from '../../lib/cache.ts';
import { createClient, onceEach } from '../../lib/client.ts';
import { isAllowed, parseSettings, type Settings } from '../../lib/config.ts';
import { RECORD_HEADER, headerValue, visitorRecord } from '../../lib/record.ts';
import { refusal } from '../../lib/refusal.ts';
import { judge } from '../../lib/rules.ts';

const USER_AGENT = 'internetdata-netlify/1.0.0';

// Every page and function, never a static file: a visitor refused the page gets nothing from its images.
export const config: Config = {
    path: '/*',
    excludedPattern: '\\.(?:avif|css|gif|ico|jpe?g|js|map|mp4|otf|png|svg|ttf|txt|webm|webp|woff2?|xml)$',
    onError: 'bypass',
};

const warn = onceEach((message) => console.warn(message));

/** Looks the visitor up, refuses one your rules match, and hands the rest of your site what was found. */
export default async function internetdata(request: Request, context: Context): Promise<Response | undefined> {
    // Any copy of the header a visitor sent goes first, which is what lets your site trust it.
    request.headers.delete(RECORD_HEADER);
    try {
        return await check(request, context);
    } catch (err) {
        // A failure of our own never takes your site down.
        console.error('[internetdata] letting a request through after an error:', err);
        return undefined;
    }
}

async function check(request: Request, context: Context): Promise<Response | undefined> {
    const { settings, core } = runtime();
    const path = new URL(request.url).pathname;
    if (settings === undefined || core === undefined || isAllowed(settings, context.ip, path)) {
        return undefined;
    }
    const lookup = await core.evaluate(context) ?? { blocked: false };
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
    core?: Core<Context>;
}

let kept: Runtime | undefined;

// Kept while this copy of the function lives, since the client holds the answers it has seen.
function runtime(): Runtime {
    if (kept === undefined) {
        const parsed = parseSettings(Netlify.env.toObject());
        if (parsed.ok) {
            const settings = parsed.settings;
            const client = createClient(settings, USER_AGENT, cachedFetch(region, settings.apiKey, settings.cacheTtl, fetch));
            kept = {
                settings: settings,
                core: createCore<Context>({
                    client: client, timeoutMs: settings.timeoutMs, retries: 0,
                }, (context) => context.ip),
            };
        } else {
            warn(`checking no one until these are fixed: ${parsed.problems.join('; ')}`);
            kept = {};
        }
    }
    return kept;
}
