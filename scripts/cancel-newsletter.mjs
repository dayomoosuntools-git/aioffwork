// 取消今天排程的電子報（改回草稿，不會寄出）
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const twToday = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const file = path.join(root, 'newsletter', `${twToday}.json`);
if (!fs.existsSync(file)) { console.log('今天沒有排程的電子報。'); process.exit(0); }
const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!rec.id) { console.log('今天的電子報沒有排程編號，無需取消。'); process.exit(0); }
const res = await fetch(`https://api.buttondown.com/v1/emails/${rec.id}`, {
  method: 'PATCH',
  headers: { Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'draft' }),
});
if (!res.ok) { console.error(`取消失敗 ${res.status}`); process.exit(1); }
rec.status = 'cancelled';
fs.writeFileSync(file, JSON.stringify(rec, null, 2));
console.log('已取消，改回草稿。');
