// 把 Buttondown 的電子報名稱（name）和寄件人名稱（from_name）改成 site.config.json 的 newsletterName。只動這兩欄，手動執行（大有 12/26 同意）
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const stop = (m) => { console.log(m); process.exit(1); };
const api = async (method, u, body) => {
  const r = await fetch(`https://api.buttondown.com/v1${u}`, { method, headers: { Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}`, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const t = await r.text();
  if (!r.ok) stop(`Buttondown 回應 ${r.status}：${t.slice(0, 300)}`);
  return JSON.parse(t);
};
const find = async () => {
  const l = (await api('GET', '/newsletters')).results.filter((x) => x.username === cfg.buttondownUser);
  if (l.length !== 1) stop(`找到 ${l.length} 份電子報，不動`);
  return l[0];
};
const a = await find();
console.log(`改之前：name=${a.name}｜from_name=${a.from_name}`);
await api('PATCH', `/newsletters/${a.id}`, { name: cfg.newsletterName, from_name: cfg.newsletterName });
const b = await find();
console.log(`改之後：name=${b.name}｜from_name=${b.from_name}`);
// 其他設定不該變；只印欄位名稱，不印內容
const other = Object.keys({ ...a, ...b }).filter((k) => !['name', 'from_name'].includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
console.log(`其他有變的欄位：${other.join('、') || '沒有'}`);
if (b.name !== cfg.newsletterName || b.from_name !== cfg.newsletterName) stop('沒改成功');
