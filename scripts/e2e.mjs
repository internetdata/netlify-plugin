// The site under `netlify dev`, whose edge functions run in Deno as Netlify's do:
// node scripts/e2e.mjs [<the netlify command>]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { rm, writeFile } from 'node:fs/promises';

const [command = 'npx', ...args] = process.argv.length > 2 ? process.argv.slice(2) : ['npx', '--yes', 'netlify-cli'];
const site = 'http://127.0.0.1:8888';

// `netlify dev` hands an edge function what this file sets, never the shell's own variables.
const envFile = new URL('../.env.development.local', import.meta.url);
await writeFile(envFile, 'INTERNETDATA_API_KEY=test-key\nBLOCK_COUNTRIES=NL\n', { flag: 'wx' });
// The CLI serves a function on `localhost` and calls it on 127.0.0.1.
const dev = spawn(command, [...args, 'dev', '--offline', '--no-open', '--port', '8888'], {
    detached: true, env: { ...process.env, NODE_OPTIONS: '--dns-result-order=ipv4first' },
});
let log = '';
for (const stream of [dev.stdout, dev.stderr]) {
    stream.setEncoding('utf8').on('data', (text) => {
        log += text;
    });
}

function get(path, ip, headers = {}) {
    return fetch(`${site}${path}`, { headers: { 'x-nf-client-connection-ip': ip, ...headers } });
}

try {
    let first;
    for (let i = 0; i < 60 && first?.status !== 200; i++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        first = await get('/api/visitor', '127.0.0.1', { 'x-internetdata': '{"signals":["forged"]}' }).catch(() => undefined);
    }
    assert.equal(first?.status, 200, 'the site answers');
    const visitor = await first.json();
    // The CLI calls every visitor 127.0.0.1, which the client answers itself as a private address.
    assert.deepEqual([visitor.ip, visitor.signals, visitor.result.is_bogon], ['127.0.0.1', [], true]);
    const page = await get('/', '127.0.0.1');
    assert.deepEqual([page.status, (await page.text()).includes('/visitor.js')], [200, true]);
    assert.match(log, /Loaded edge function internetdata/);
    assert.doesNotMatch(log, /Failed to load|letting a request through after an error/);
    console.log('ok: under netlify dev, the edge function runs and hands a function its visitor');
} catch (err) {
    console.error(log);
    throw err;
} finally {
    process.kill(-dev.pid);
    await rm(envFile);
}
