// 每天讀一次訂閱人數（只存數字，不存任何 Email）
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const res = await fetch('https://api.buttondown.com/v1/subscribers?type=regular&page_size=1', {
  headers: { Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}` },
});
if (!res.ok) { console.error(`讀取失敗 ${res.status}`); process.exit(1); }
const data = await res.json();
const stats = { subscribers: data.count ?? 0, updated: new Date().toISOString() };
fs.writeFileSync(path.join(root, 'data', 'stats.json'), JSON.stringify(stats, null, 2));
console.log(`訂閱人數：${stats.subscribers}`);
