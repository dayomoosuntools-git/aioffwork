// 電子報改名時用：把 Buttondown 那封「還是草稿」的信裡的舊名換成新名。只換字，不寄出、不排程，也保留大有自己改過的內容
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const { BUTTONDOWN_API_KEY: key, OLD_NAME: old, ISSUE_DATE: date } = process.env;
const file = path.join(root, 'newsletter', `${date}.json`);
const stop = (m, c = 1) => { console.log(m); process.exit(c); };
if (!key || !old || !fs.existsSync(file)) stop('缺少金鑰、舊名稱或那一期的紀錄');
const { id } = JSON.parse(fs.readFileSync(file, 'utf8'));
const api = async (method, body) => {
  const r = await fetch(`https://api.buttondown.com/v1/emails/${id}`, { method, headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const t = await r.text();
  if (!r.ok) stop(`Buttondown 回應 ${r.status}：${t.slice(0, 300)}`);
  return JSON.parse(t);
};
const swap = (s) => (s || '').replaceAll(old, cfg.newsletterName);
const count = (s, w) => (s || '').split(w).length - 1;
const a = await api('GET');
console.log(`改之前：${a.status}｜舊名 ${count(a.body, old)} 處`);
if (a.status !== 'draft') stop('不是草稿，不動它');
await api('PATCH', { subject: swap(a.subject), description: swap(a.description), body: swap(a.body) });
const b = await api('GET');
const all = [b.subject, b.description, b.body].join('\n');
console.log(`改之後：${b.status}｜${b.subject}｜${b.description}`);
console.log(`「${cfg.newsletterName}」${count(all, cfg.newsletterName)} 處｜「${old}」${count(all, old)} 處｜「大有週報」${count(all, '大有週報')} 處`);
console.log(`只有名稱不同：${b.body === swap(a.body)}`);
// 跟網站上存的信件底稿比對
const md = path.join(root, 'newsletter', `${date}.md`);
const local = swap(fs.readFileSync(md, 'utf8'));
fs.writeFileSync(md, local);
console.log(`跟底稿一致：${local.includes(b.body.trim())}`);
if (b.status !== 'draft' || count(all, old)) stop('結果不對，請到 Buttondown 檢查');
