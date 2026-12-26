// 查最近幾封電子報的寄送狀態（只印數字與狀態，不印訂閱者信箱）
const key = process.env.BUTTONDOWN_API_KEY;
const h = { Authorization: `Token ${key}` };
const get = (u) => fetch(`https://api.buttondown.com/v1${u}`, { headers: h }).then(async (r) => ({ s: r.status, j: await r.json().catch(() => null) }));
const { j } = await get('/emails?ordering=-creation_date&page_size=8');
for (const e of (j?.results || []).slice(0, 8)) {
  const a = await get(`/emails/${e.id}/analytics`);
  console.log(e.id, e.status, e.publish_date, JSON.stringify(a.j));
}
for (const st of ['scheduled', 'about_to_send', 'in_flight', 'draft']) { const q = await get(`/emails?status=${st}`); console.log(`狀態 ${st}：HTTP ${q.s}，${q.j?.count ?? '讀不到'} 封`, (q.j?.results || []).map((e) => `${e.id}:${e.status}`).join(' ')); }
const s = await get('/subscribers?page_size=5');
for (const x of s.j?.results || []) console.log('subscriber', x.type, (x.email_address || '').replace(/^(.).*(@.*)$/, '$1***$2'), x.creation_date);

// 電子報在 Buttondown 的名稱設定（只讀）
const n = await get('/newsletters');
for (const x of n.j?.results || []) console.log(`設定：name=${x.name}｜from_name=${x.from_name}｜description=${x.description}`);
