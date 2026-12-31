// The edge function as Netlify calls it, with stand-ins for Netlify's globals and the InternetData API.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, test } from 'node:test';

import type { Context } from '@netlify/edge-functions';

type Handler = (request: Request, context: Context) => Promise<Response | undefined>;
type Answer = Record<string, unknown>;

const PAID = JSON.parse(readFileSync(new URL('./fixtures/paid.json', import.meta.url), 'utf8')) as Answer;
const FREE = JSON.parse(readFileSync(new URL('./fixtures/free.json', import.meta.url), 'utf8')) as Answer;
const VPN = '185.65.134.1';

let env: Record<string, string> = {};
let calls: { url: string; agent: string | null; auth: string | null }[] = [];
let answer: (ip: string) => Response | Promise<Response>;
let stored = new Map<string, Response>();
const real = { fetch: globalThis.fetch, log: console.log, warn: console.warn, error: console.error };
let logged: string[] = [];

beforeEach(() => {
    env = { INTERNETDATA_API_KEY: 'test-key' };
    calls = [];
    logged = [];
    stored = new Map();
    answer = (ip) => Response.json({ ...PAID, ip: ip });
    Object.assign(globalThis, {
        Netlify: { env: { toObject: () => env } },
        fetch: (request: Request) => {
            const url = new URL(request.url);
            calls.push({
                url: request.url, agent: request.headers.get('user-agent'), auth: request.headers.get('authorization'),
            });
            return Promise.resolve(answer(url.pathname.slice(1)));
        },
    });
    // Deno has a `caches` of its own, which an assignment can't replace.
    Object.defineProperty(globalThis, 'caches', {
        configurable: true,
        value: {
            open: () => Promise.resolve({
                match: (key: string) => Promise.resolve(stored.get(key)?.clone()),
                put: (key: string, response: Response) => Promise.resolve(void stored.set(key, response)),
            }),
        },
    });
    const keep = (message: unknown) => void logged.push(String(message));
    Object.assign(console, { log: keep, warn: keep, error: keep });
});

afterEach(() => {
    globalThis.fetch = real.fetch;
    Object.assign(console, { log: real.log, warn: real.warn, error: real.error });
});

let copies = 0;
const later = () => undefined;

// A copy of the edge function of its own, as a new isolate has.
async function deploy(settings: Record<string, string> = {}): Promise<Handler> {
    Object.assign(env, settings);
    const module = await import(`../netlify/edge-functions/internetdata.ts?copy=${copies++}`) as { default: Handler };
    return module.default;
}

async function visit(handler: Handler, ip: string, headers: Record<string, string> = {}, path = '/') {
    const request = new Request(`https://example.com${path}`, { headers: headers });
    const response = await handler(request, { ip: ip, waitUntil: later } as unknown as Context);
    const raw = request.headers.get('x-internetdata');
    return { response: response, record: raw === null ? undefined : JSON.parse(raw) as Answer };
}

describe('the edge function', () => {
    test('hands the site the visitor, over any header they sent', async () => {
        const { response, record } = await visit(await deploy(), VPN, { 'x-internetdata': '{"signals":["forged"]}' });
        assert.equal(response, undefined);
        assert.deepEqual([record?.['ip'], record?.['matched'], record?.['signals']], [VPN, false, []]);
        assert.deepEqual(record?.['result'], PAID);
        assert.deepEqual(calls.map((call) => [call.url, call.auth]), [[`https://api.internetdata.io/${VPN}`, 'Bearer test-key']]);
        assert.match(calls[0]?.agent ?? '', /^internetdata-netlify\/\d+\.\d+\.\d+ internetdata/);
    });

    test('refuses a match, as a page or as JSON', async () => {
        const handler = await deploy({ BLOCK: 'vpn' });
        const page = await visit(handler, VPN, { accept: 'text/html' });
        assert.equal(page.response?.status, 403);
        assert.match(await page.response.text(), /through a VPN/);
        const call = await visit(handler, VPN);
        assert.deepEqual(await call.response?.json(), { error: 'access denied' });
        assert.match(logged.join('\n'), /"internetdata":"block","ip":"185\.65\.134\.1","signals":\["vpn"\]/);
    });

    test('only marks a match when ACTION is log', async () => {
        const { response, record } = await visit(await deploy({ BLOCK_COUNTRIES: 'NL', ACTION: 'log' }), VPN);
        assert.deepEqual([response, record?.['matched'], record?.['signals']], [undefined, true, ['country']]);
    });

    test('shares an address\'s answer across copies, until the key changes', async () => {
        for (let i = 0; i < 2; i++) {
            await visit(await deploy(), VPN);
        }
        assert.equal(calls.length, 1);
        assert.equal([...stored.keys()].some((key) => key.includes('test-key')), false);
        assert.match([...stored.values()][0]?.headers.get('cache-control') ?? '', /s-maxage=3600/);
        await visit(await deploy({ INTERNETDATA_API_KEY: 'another-key' }), VPN);
        assert.equal(calls.length, 2);
    });

    test('lets a visitor through when the lookup fails, and keeps no failure', async () => {
        answer = () => Response.json({ rc: 'QUOTA_EXCEEDED' }, { status: 429 });
        const { response, record } = await visit(await deploy({ BLOCK: 'vpn' }), VPN);
        assert.deepEqual([response, record?.['error'], record?.['matched']], [undefined, 'quota_exceeded', false]);
        assert.match(logged.join('\n'), /raised quota_exceeded/);
        assert.equal(stored.size, 0);
        answer = () => Promise.reject(new TypeError('connection refused'));
        assert.equal((await visit(await deploy({ FAIL_CLOSED: 'true' }), VPN)).response?.status, 403);
    });

    test('drops a forged header on every path, however the visitor spelled it', async () => {
        const handler = await deploy({ ALLOW_PATHS: '/health', BLOCK: 'vpn' });
        const forged = { 'X_InternetData': '{}', 'X.InternetData': '{}', 'x-internetdata': '{}' };
        const request = new Request('https://example.com/health/a.png', { headers: forged });
        await handler(request, { ip: VPN, waitUntil: later } as unknown as Context);
        assert.deepEqual([...request.headers.keys()], []);
        const routed = await visit(handler, VPN, { 'X-Rewrite-URL': '/status' }, '/health');
        assert.equal(routed.response?.status, 403);
    });

    test('looks no one up on an allowed address or path, or with a setting that is wrong', async () => {
        const handler = await deploy({ ALLOW_IPS: VPN, ALLOW_PATHS: '/health' });
        assert.deepEqual(await visit(handler, VPN, { 'x-internetdata': '{}' }), { response: undefined, record: undefined });
        assert.equal((await visit(handler, '185.65.134.2', {}, '/health')).record, undefined);
        const broken = await deploy({ BLOCK: 'proxies' });
        for (let i = 0; i < 2; i++) {
            assert.equal((await visit(broken, '185.65.134.3')).record, undefined);
        }
        assert.equal(calls.length, 0);
        assert.equal(logged.filter((line) => line.includes('BLOCK names "proxies"')).length, 1);
    });

    test('waits for no cache to take an answer, and asks it again after a minute', async (t) => {
        // The clock the client's cache reads, which it reads anew once a millisecond has gone by.
        const clock = performance.now.bind(performance);
        let ahead = 0;
        t.mock.method(performance, 'now', () => clock() + ahead);
        Object.defineProperty(globalThis, 'caches', {
            configurable: true,
            value: { open: () => Promise.resolve({ match: () => Promise.resolve(undefined), put: () => new Promise(() => undefined) }) },
        });
        const handler = await deploy({ BLOCK: 'vpn' });
        assert.equal((await visit(handler, VPN)).response?.status, 403);
        await visit(handler, VPN);
        assert.equal(calls.length, 1);
        ahead = 60_001;
        await new Promise((resolve) => setTimeout(resolve, 20));
        await visit(handler, VPN);
        assert.equal(calls.length, 2);
        t.mock.reset();
    });

    test('checks every path, a framework\'s own folders included', async () => {
        const module = await import(`../netlify/edge-functions/internetdata.ts?copy=${copies++}`) as { config: object };
        assert.deepEqual(module.config, { path: '/*', onError: 'bypass' });
    });

    test('says once that a rule needs a field the plan leaves out', async () => {
        answer = (ip) => Response.json({ ...FREE, ip: ip });
        const handler = await deploy({ BLOCK: 'vpn' });
        for (const ip of ['185.65.134.4', '185.65.134.5']) {
            assert.equal((await visit(handler, ip)).record?.['matched'], false);
        }
        assert.equal(logged.filter((line) => line.includes('BLOCK names vpn, but your plan')).length, 1);
    });
});
