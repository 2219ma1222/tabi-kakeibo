// Vercel サーバーレス関数: GET /api/rates
// ExchangeRate-API(Open Access, キー不要)から JPY 基準の最新レートを取得して返します。
// ブラウザから直接呼ばず、この関数を経由することで通信制限(CORS等)の影響を避け、
// Vercelのエッジキャッシュで外部APIへの呼び出し回数も抑えます。
const UPSTREAM = 'https://open.er-api.com/v6/latest/JPY';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ result: 'error', error: 'method_not_allowed' });
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(UPSTREAM, { signal: ac.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('upstream_status_' + r.status);
    const d = await r.json();
    if (d.result !== 'success' || !d.rates || typeof d.rates !== 'object') throw new Error('bad_payload');
    // ExchangeRate-API は1日1回更新。1時間キャッシュ、失効後も最大24時間は古い値を返しつつ裏で更新
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      result: 'success',
      base_code: 'JPY',
      time_last_update_unix: d.time_last_update_unix,
      time_next_update_unix: d.time_next_update_unix,
      rates: d.rates,
      provider: 'https://www.exchangerate-api.com',
    });
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    const error = e && e.name === 'AbortError' ? 'upstream_timeout' : String((e && e.message) || 'upstream_error');
    return res.status(502).json({ result: 'error', error });
  } finally {
    clearTimeout(timer);
  }
}
