// 第 2 期寄出前核對：只讀（全部是 GET），不改草稿、名單、排程。信箱只印類型和第一個字
import fs from 'node:fs';
const h = { Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}` };
const get = async (u) => { const r = await fetch(`https://api.buttondown.com/v1${u}`, { headers: h }); return { s: r.status, j: await r.json().catch(() => null) }; };
const id = JSON.parse(fs.readFileSync('newsletter/2026-12-29.json', 'utf8')).id;
for (const t of ['regular', 'premium', 'gifted', 'trialed', 'unpaid', 'past_due', 'churning', 'unactivated', 'unsubscribed', 'removed', 'undeliverable', 'blocked', 'complained', 'churned', 'paused', 'upcoming']) {
  const q = await get(`/subscribers?type=${t}`);
  if (q.s !== 200 || q.j.count) console.log(`名單 ${t}：HTTP ${q.s}｜${q.j?.count} 位｜`, (q.j?.results || []).map((x) => `${String(x.email_address)[0]}*** 加入 ${x.creation_date.slice(0, 10)} 來源 ${x.source || ''}`).join('；'));
}
const all = await get('/subscribers'); console.log(`名單 不分類：HTTP ${all.s}｜${all.j?.count} 位`);
const { j: e } = await get(`/emails/${id}`);
console.log(`草稿：${e.status}｜主旨 ${e.subject}｜預覽文字 ${e.description}｜收件篩選 ${JSON.stringify(e.filters)}｜類型 ${e.email_type}｜最後修改 ${e.modification_date}｜時間欄 ${e.publish_date}`);
const norm = (t) => t.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, '');
const md = fs.readFileSync('newsletter/2026-12-29.md', 'utf8');
const x = norm(e.body), y = norm(md.slice(md.indexOf('<')));
let i = 0; while (i < x.length && x[i] === y[i]) i++;
console.log(`草稿跟底稿：${x === y ? '一致' : `不一致，第 ${i} 字起，草稿「${x.slice(i, i + 80)}」底稿「${y.slice(i, i + 80)}」`}｜長度 ${x.length}/${y.length}`);
for (const st of ['scheduled', 'about_to_send', 'in_flight', 'draft']) { const q = await get(`/emails?status=${st}`); console.log(`狀態 ${st}：${q.j?.count} 封`); }
