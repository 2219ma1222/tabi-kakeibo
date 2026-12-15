// api/rates.js の動作確認(外部通信はモック)。実行: npm run test:api
import handler from '../api/rates.js';
function run(mock) {
  globalThis.fetch = mock;
  return new Promise((resolve) => {
    const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(b) { resolve({ code: this.code, body: b, h: this.h }); } };
    handler({ method: 'GET' }, res);
  });
}
const ok = await run(async () => ({ ok: true, json: async () => ({ result: 'success', rates: { EUR: 0.0055 }, time_last_update_unix: 1 }) }));
const bad = await run(async () => ({ ok: false, status: 503 }));
const net = await run(async () => { throw new Error('network'); });
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
assert(ok.code === 200 && ok.body.rates.EUR === 0.0055, 'success');
assert(bad.code === 502 && bad.h['Cache-Control'] === 'no-store', 'upstream error');
assert(net.code === 502, 'network error');
console.log('api/rates.js: OK');
