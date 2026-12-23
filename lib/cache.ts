/** A platform's own cache, which outlives one copy of this code: a string by its key, for a number of seconds. */
export interface Store {
    get(key: string): Promise<string | undefined>;
    set(key: string, value: string, ttlS: number): Promise<void>;
}

// A lookup's path is the address alone.
const LOOKUP_PATH = /^\/([0-9A-Fa-f:.]+)$/;

/**
 * A `fetch` for the client that keeps each answer in `store` for `ttlS` seconds, and never a failure. A key holds a
 * digest of the API key beside the address, so no answer outlives a change of key.
 */
export function cachedFetch(store: Store, apiKey: string, ttlS: number, send: typeof fetch): typeof fetch {
    let keyTag: string | undefined;
    return async (input, init) => {
        const request = new Request(input, init);
        const address = LOOKUP_PATH.exec(new URL(request.url).pathname)?.[1];
        if (ttlS === 0 || request.method !== 'GET' || address === undefined) {
            return send(request);
        }
        keyTag ??= await digest(apiKey);
        const key = `internetdata/${keyTag}/${address}`;
        const kept = await store.get(key);
        if (kept !== undefined) {
            return answer(kept);
        }
        const response = await send(request);
        if (response.status !== 200) {
            return response;
        }
        const body = await response.text();
        await store.set(key, body, ttlS);
        return answer(body);
    };
}

function answer(body: string): Response {
    return new Response(body, { headers: { 'content-type': 'application/json' } });
}

async function digest(text: string): Promise<string> {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(bytes).slice(0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
