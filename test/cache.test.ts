// Answers kept in a platform's own cache, whatever that cache does.
import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { cachedFetch, type Store } from '../lib/cache.ts';

const ANSWER = '{"ip":"2606:4700::1111","location":{"country":"US"}}';
// As the client sends an IPv6 address, its colons encoded.
const LOOKUP = 'https://api.internetdata.io/2606%3A4700%3A%3A1111';

let sent = 0;
let warnings: string[] = [];
let body = ANSWER;
let status = 200;

beforeEach(() => {
    sent = 0;
    warnings = [];
    body = ANSWER;
    status = 200;
});

function send(): Promise<Response> {
    sent++;
    return Promise.resolve(new Response(body, { status: status }));
}

function memory(): Store & { kept: Map<string, string> } {
    const kept = new Map<string, string>();
    return {
        kept: kept,
        get: (key) => Promise.resolve(kept.get(key)),
        set: (key, value) => Promise.resolve(void kept.set(key, value)),
    };
}

const cached = (store: Store, key = 'test-key', ttlS = 60) => (
    cachedFetch(store, key, ttlS, send as typeof fetch, (message) => warnings.push(message))
);

describe('the cache', () => {
    test('keeps an IPv6 address\'s answer for every copy, by a digest of the key', async () => {
        const store = memory();
        for (let i = 0; i < 2; i++) {
            assert.equal(await (await cached(store)(LOOKUP)).text(), ANSWER);
        }
        assert.equal(sent, 1);
        assert.match([...store.kept.keys()].join(), /^internetdata\/[0-9a-f]{16}\/2606:4700::1111$/);
        await cached(store, 'another-key')(LOOKUP);
        assert.equal(sent, 2);
    });

    test('keeps an answer from a base URL with a path of its own', async () => {
        const store = memory();
        for (let i = 0; i < 2; i++) {
            await cached(store)('https://example.com/@us/api/185.65.134.1');
        }
        assert.deepEqual([sent, store.kept.size], [1, 1]);
    });

    test('keeps no failure, nor an answer that is not one', async () => {
        const store = memory();
        for (const [text, code] of [['{"rc":"DOWN"}', 500], ['<html>', 200], ['{}', 200], ['null', 200], ['{"ip":"::1","cap_reached":true}', 200]] as const) {
            body = text;
            status = code;
            assert.equal(await (await cached(store)(LOOKUP)).text(), text);
        }
        assert.equal(store.kept.size, 0);
    });

    test('leaves anything but a lookup alone, and everything when it keeps nothing', async () => {
        const store = memory();
        await cached(store)('https://api.internetdata.io/api/v1/entitlement');
        await cached(store)(LOOKUP, { method: 'POST' });
        await cached(store, 'test-key', 0)(LOOKUP);
        assert.deepEqual([sent, store.kept.size], [3, 0]);
    });

    test('that fails costs a lookup its place in it and nothing else', async () => {
        const broken: Store = {
            get: () => Promise.reject(new Error('no cache')), set: () => Promise.reject(new Error('full')),
        };
        assert.equal(await (await cached(broken)(LOOKUP)).text(), ANSWER);
        assert.deepEqual(warnings, ['could not read the cache: Error: no cache', 'could not write the cache: Error: full']);
    });
});
