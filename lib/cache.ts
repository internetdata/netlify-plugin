/** A platform's own cache, which outlives one copy of this code: a string by its key, for a number of seconds. */
export interface Store {
    get(key: string): Promise<string | undefined>;
    set(key: string, value: string, ttlS: number): Promise<void>;
}

// A lookup's path ends in the address, an IPv6 one's colons encoded. A base URL of yours can have a path before it.
const LOOKUP_PATH = /\/([0-9A-Fa-f:.]+)$/;

/**
 * A `fetch` for the client that keeps each answer in `store` for `ttlS` seconds, and never a failure. A key holds a
 * digest of the API key beside the address, so no answer outlives a change of key. A store that fails costs a lookup its
 * place in the cache and nothing else.
 */
export function cachedFetch(
    store: Store, apiKey: string, ttlS: number, send: typeof fetch, warn: (message: string) => void,
): typeof fetch {
    let keyTag: string | undefined;
    return async (input, init) => {
        const request = new Request(input, init);
        const address = LOOKUP_PATH.exec(decodeURIComponent(new URL(request.url).pathname))?.[1];
        if (ttlS === 0 || request.method !== 'GET' || address === undefined) {
            return send(request);
        }
        keyTag ??= await digest(apiKey);
        const key = `internetdata/${keyTag}/${address}`;
        const kept = await store.get(key).catch((err: unknown) => {
            warn(`could not read the cache: ${String(err)}`);
            return undefined;
        });
        if (kept !== undefined) {
            return answer(kept);
        }
        const response = await send(request);
        if (response.status !== 200) {
            return response;
        }
        const body = await response.text();
        if (isWhole(body)) {
            await store.set(key, body, ttlS).catch((err: unknown) => warn(`could not write the cache: ${String(err)}`));
        }
        return answer(body);
    };
}

// A lookup's answer, not a proxy's page nor one cut short by a spent quota: kept, either would fail every lookup of
// that address until it ran out.
function isWhole(body: string): boolean {
    try {
        const read = JSON.parse(body) as { ip?: unknown; cap_reached?: unknown } | null;
        return typeof read?.ip === 'string' && read.cap_reached !== true;
    } catch {
        return false;
    }
}

function answer(body: string): Response {
    return new Response(body, { headers: { 'content-type': 'application/json' } });
}

async function digest(text: string): Promise<string> {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
