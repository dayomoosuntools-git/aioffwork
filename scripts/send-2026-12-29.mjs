// 只寄第 2 期這一次：大有 2026-12-27 看過最終內容和主旨後同意 12/29 中午 12:00 寄給當時全部已確認的訂閱者。其他期一律只存草稿，他說可以才寄。
// 主旨、預覽文字、內容跟他看過的那一版有一點不同就不寄。
// 作法：12/29（台灣）三篇文章頁都打得開，才把 Buttondown 那封草稿排在 12:00 寄出。打不開、草稿不對、或他已經自己寄了，就不動。
// MODE=check 只看不改；MODE=test 排程後馬上改回草稿，確認設定寫得進去；其他＝正式
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const mode = process.env.MODE || 'run';
const DATE = '2026-12-29';
// 他同意的那一版：body 是去掉註解和空白後的 sha256
const OK = {
  subject: '回信、比價交給 AI，四個助理哪個最適合你？',
  description: '四個 AI 助理比一比。還有：主管用紅筆改滿的簡報，AI 改得完嗎？打一段字就能做動畫',
  body: '85b8da1351da249f38e978ea55399c9103617c666dfb0d4fd81a14714d8c0f3b',
};
const T = (hm) => Date.parse(`${DATE}T${hm}:00+08:00`);
const file = path.join(root, 'newsletter', `${DATE}.json`);
const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
const key = process.env.BUTTONDOWN_API_KEY;
const stop = (msg, code = 1) => { console.log(msg); process.exit(code); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tw = (t) => new Date(Number(t) + 8 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
if (!key) stop('缺少 BUTTONDOWN_API_KEY');

const api = async (method, body) => {
  const r = await fetch(`https://api.buttondown.com/v1/emails/${rec.id}`, {
    method,
    headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json', ...(body?.status === 'scheduled' ? { 'X-Buttondown-Live-Dangerously': 'true' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await r.text();
  if (!r.ok) stop(`Buttondown 回應 ${r.status}：${text.slice(0, 300)}`);
  return JSON.parse(text);
};
// 只有還是草稿、而且是正確那一版才往下走
const draft = async () => {
  const e = await api('GET');
  console.log(`Buttondown：${e.status}｜${e.publish_date || '沒有寄出時間'}｜${e.subject}`);
  if (e.status !== 'draft') stop(`不是草稿（${e.status}），可能已排好或已寄出，不再動它`, 0);
  const body = crypto.createHash('sha256').update(e.body.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, '')).digest('hex');
  const bad = [e.subject !== OK.subject && '主旨', e.description !== OK.description && '預覽文字', body !== OK.body && '內容'].filter(Boolean);
  if (bad.length) stop(`跟他看過的那一版不同，不寄：${bad.join('、')}`);
  console.log('主旨、預覽文字、內容都跟他看過的那一版相同');
  return e;
};
const missing = async () => {
  const bad = [];
  for (const s of rec.posts) {
    const r = await fetch(`${cfg.baseUrl}/posts/${s}.html?check=${Date.now()}`).catch(() => null);
    if (r?.status !== 200) bad.push(s);
  }
  return bad;
};
const schedule = async (t) => {
  await api('PATCH', { status: 'scheduled', publish_date: new Date(t).toISOString().slice(0, 19) + 'Z' });
  const e = await api('GET');
  console.log(`設定後：${e.status}｜台灣時間 ${tw(Date.parse(e.publish_date))}`);
  if (e.status !== 'scheduled' || Math.abs(Date.parse(e.publish_date) - t) > 60e3) { await api('PATCH', { status: 'draft' }); stop('寄出時間沒寫對，已改回草稿'); }
  return e;
};

await draft();
if (mode === 'check') stop(`只檢查。還打不開的文章頁：${(await missing()).join('、') || '沒有'}`, 0);
if (mode === 'test') {
  await schedule(T('12:00'));
  await api('PATCH', { status: 'draft' });
  const e = await api('GET');
  stop(`測完改回：${e.status}`, e.status === 'draft' ? 0 : 1);
}

// 太早啟動就等到 12/29 00:01；一次最多等 5 小時，更早的留給後面的班次
let now = Date.now();
if (now < T('00:01')) {
  if (T('00:01') - now > 5 * 3600e3) stop(`台灣時間 ${tw(now)}，還太早，交給後面的班次`, 0);
  await sleep(T('00:01') - now);
}
if (Date.now() > T('15:00')) stop('已經過了 12/29 下午 3 點，不寄');

let bad = await missing();
for (let i = 0; bad.length && i < 30; i++) {
  if (i % 10 === 0) {
    console.log(`還沒上線：${bad.join('、')}，重新建置網站`);
    const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/deploy.yml/dispatches`, {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ ref: 'main' }),
    }).catch(() => null);
    console.log(`觸發建置：${r?.status}`);
  }
  await sleep(60e3);
  bad = await missing();
}
if (bad.length) stop(`文章頁打不開，不寄：${bad.join('、')}`);
console.log('三篇文章都打得開');

await draft(); // 等待期間他可能自己寄了，再看一次
if (Date.now() > T('15:00')) stop('已經過了 12/29 下午 3 點，不寄');
const at = Math.max(T('12:00'), Date.now() + 3 * 60e3);
const e = await schedule(at);
fs.writeFileSync(file, JSON.stringify({ ...rec, status: 'scheduled', publish_date: e.publish_date }, null, 2));
const issuesFile = path.join(root, 'data', 'issues.json');
let issues = [];
try { issues = JSON.parse(fs.readFileSync(issuesFile, 'utf8')); } catch {}
fs.writeFileSync(issuesFile, JSON.stringify([{ date: DATE, subject: e.subject, url: e.absolute_url || `https://buttondown.com/${cfg.buttondownUser}/archive` }, ...issues.filter((x) => x.date !== DATE)], null, 2));
console.log(`第 2 期已排好，台灣時間 ${tw(at)} 寄出`);
