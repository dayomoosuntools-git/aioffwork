// 版面驗證：在 Buttondown 建一份「草稿」（不寄出、不排程），讀回來比對 HTML 有沒有被改掉，然後刪除。
// 用法：node scripts/newsletter.mjs --dry-run --force --date=2026-12-17 && node scripts/draft-check.mjs 2026-12-17
// 只印比對結果，不印金鑰與內文。
import fs from 'node:fs';
const date = process.argv[2];
const { subject, body } = JSON.parse(fs.readFileSync(`newsletter/${date}.json`, 'utf8'));
const key = process.env.BUTTONDOWN_API_KEY;
if (!key) { console.error('缺少 BUTTONDOWN_API_KEY'); process.exit(1); }
const api = (p, opt = {}) => fetch(`https://api.buttondown.com/v1${p}`, { ...opt, headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' } });
const count = (s, re) => (String(s || '').match(re) || []).length;
const stats = (s) => ({ length: String(s || '').length, style屬性: count(s, /style="/g), table: count(s, /<table/g), 按鈕: count(s, /看做法與指令/g), textWrap: count(s, /text-wrap:/g) });

let id;
try {
  const res = await api('/emails', { method: 'POST', body: JSON.stringify({ subject: `[版面測試草稿，不寄出] ${subject}`, body, status: 'draft', ...(process.env.TEMPLATE ? { template: process.env.TEMPLATE } : {}) }) });
  const text = await res.text();
  if (!res.ok) { console.error(`建立草稿失敗 ${res.status}：${text.slice(0, 400)}`); process.exit(1); }
  const created = JSON.parse(text);
  id = created.id;
  console.log('建立後狀態：', created.status);
  if (created.status !== 'draft') throw new Error('狀態不是草稿，立刻刪除');
  const got = await (await api(`/emails/${id}`)).json();
  console.log('欄位：', Object.keys(got).join(', '));
  console.log('送出的內容：', JSON.stringify(stats(body)));
  console.log('存下的內容：', JSON.stringify(stats(got.body)));
  console.log('內容完全相同：', got.body === body);
  console.log('套用模板：', got.template ?? '(預設)');
  fs.mkdirSync('out', { recursive: true });
  const render = async (eid, name) => { const r = await api(`/emails/${eid}/renders?target=email`); const t = await r.text(); console.log(`render ${name}：HTTP ${r.status}`); if (r.ok) { const j = JSON.parse(t); const h = String(j.html ?? j.rendered_html ?? j.body ?? t); fs.writeFileSync(`out/${name}.html`, h);
      // 只印外框結構（網址與信箱遮掉），不印內文；repo 公開，log 也公開
      const red = (x) => x.replace(/https?:\/\/[^"'\s)]+/g, 'URL').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, 'EMAIL');
      const at = h.indexOf('有話聊'); const endAt = h.lastIndexOf('不會使用你個人資訊');
      console.log(`== ${name} keys=${Object.keys(j).join(',')} len=${h.length}`);
      console.log(`== ${name} 外框前段 ==\n` + red(at > 0 ? h.slice(0, at) : h.slice(0, 6000)).replace(/>[^<]{40,}</g, '>…<'));
      if (endAt > 0) console.log(`== ${name} 外框後段 ==\n` + red(h.slice(endAt, endAt + 4000)).replace(/>[^<]{40,}</g, '>…<')); fs.writeFileSync(`out/${name}.json`, t); } };
  await render(id, `draft-${process.env.TEMPLATE || 'default'}`);
  if (process.env.SENT_ID) await render(process.env.SENT_ID, 'sent');
  for (const k of Object.keys(got)) if (typeof got[k] === 'string' && /<table/.test(got[k]) && k !== 'body') console.log(`其他含 HTML 的欄位 ${k}：`, JSON.stringify(stats(got[k])));
} finally {
  if (id) {
    const del = await api(`/emails/${id}`, { method: 'DELETE' });
    console.log('刪除草稿：', del.status);
    const after = await api(`/emails/${id}`);
    const a = after.ok ? (await after.json()).status : `HTTP ${after.status}`;
    console.log('刪除後查詢：', a);
  }
}
