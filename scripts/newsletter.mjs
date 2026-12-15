// 每 3 天一封電子報：彙整最近 3 天文章，排程在台灣時間 12:00 寄出（10:00 會先發預覽通知）
// 用法：node scripts/newsletter.mjs [--dry-run] [--force]
// 需要環境變數 BUTTONDOWN_API_KEY（由使用者存在 GitHub Secrets，程式不會印出）
import fs from 'node:fs';
import path from 'node:path';
import { parsePost } from '../src/md.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const args = new Set(process.argv.slice(2));
const dry = args.has('--dry-run');
const force = args.has('--force');

const FIRST_ISSUE = '2026-12-17'; // 第一封
const now = new Date();
const twToday = new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10);
const dayDiff = Math.round((Date.parse(twToday) - Date.parse(FIRST_ISSUE)) / 86400e3);
if (!force && (dayDiff < 0 || dayDiff % cfg.newsletterEveryDays !== 0)) {
  console.log(`${twToday} 不是寄送日，略過。`);
  process.exit(0);
}

const from = new Date(Date.parse(twToday) - (cfg.newsletterEveryDays - 1) * 86400e3).toISOString().slice(0, 10);
const posts = fs.readdirSync(path.join(root, 'posts')).filter((f) => f.endsWith('.md')).map((f) => {
  const { meta } = parsePost(fs.readFileSync(path.join(root, 'posts', f), 'utf8'));
  return { ...meta, slug: f.replace(/\.md$/, '') };
}).filter((p) => p.draft !== 'true' && p.date >= from && p.date <= twToday)
  .sort((a, b) => (a.date + (a.order || '0')).localeCompare(b.date + (b.order || '0')));

if (posts.length === 0) {
  console.log('這 3 天沒有新文章，不寄。');
  process.exit(0);
}

const [y, m, d] = twToday.split('-').map(Number);
const issueNo = Math.floor(Math.max(dayDiff, 0) / cfg.newsletterEveryDays) + 1;
const top = posts.find((p) => p.category === 'work') || posts[0];
const subject = `AI Off Work 第 ${issueNo} 期｜${top.title}`;
const label = { work: '工作', life: '生活' };

// 「有話聊」：letters/YYYY-MM-DD.md 有內容才放在最上方，沒有就整塊不出現
let letter = '';
try { letter = fs.readFileSync(path.join(root, 'letters', `${twToday}.md`), 'utf8').trim(); } catch {}

// 手機排版：最後幾個字綁在一起，避免最後一行只剩一兩個字（信件只能用行內樣式）
const tailAt = (c) => { const min = Math.max(0, c.length - 16); let i = Math.max(0, c.length - 4); while (i > min && /[A-Za-z0-9/.:@ -]/.test(c[i - 1])) i--; while (c[i] === ' ') i++; return i; };
const tidy = (s = '') => { s = String(s).replace(/(\d) (?=[^\x00-\x7f])/g, '$1\u00a0'); const c = Array.from(s); if (c.length < 8) return s; const i = tailAt(c); return c.slice(0, i).join('') + '<span style="white-space:nowrap">' + c.slice(i).join('') + '</span>'; };
const tidyPara = (t) => t.split(/\n{2,}/).map((p) => (/[\[\]*_#>`<|-]/.test(p) || p.includes('\n') ? p : tidy(p))).join('\n\n');

const body = [
  tidy(`嗨，這是 AI Off Work 第 ${issueNo} 期（${m}/${d}）。`),
  '',
  ...(letter ? ['## 有話聊', '', tidyPara(letter), '', '---', ''] : []),
  tidy(`最近 3 天我們整理了 ${posts.length} 則上班族用得到的 AI 新知，每則都附可直接複製的指令。挑一則今天就試：`),
  '',
  ...posts.flatMap((p, i) => [
    `## ${i + 1}. ${tidy(p.title)}`,
    '',
    `**${label[p.category] || ''}${p.taiwan === 'yes' ? '｜台灣可用' : ''}${p.minutes ? `｜約 ${p.minutes} 分鐘` : ''}**`,
    '',
    tidy(p.summary),
    '',
    `[看做法與指令](${cfg.baseUrl}/posts/${p.slug}.html)`,
    '',
  ]),
  '---',
  '',
  `這份電子報由 AI 助理自動彙整與寄出。網站每 3 天更新一批：${cfg.baseUrl}`,
  '',
  '覺得有用，轉寄給同事吧。',
  '',
  '大有牧森選品｜<br>有話聊，把腦袋與生活的好康都給你',
].join('\n');

// 台灣 12:00 = UTC 04:00
const publish = new Date(`${twToday}T04:00:00Z`);
const record = { date: twToday, issue: issueNo, subject, posts: posts.map((p) => p.slug), publish_date: publish.toISOString(), status: dry ? 'dry-run' : 'pending' };
fs.mkdirSync(path.join(root, 'newsletter'), { recursive: true });
fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.md`), `# ${subject}\n\n預計寄出：台灣時間 ${twToday} 12:00\n\n${body}\n`);

if (dry) {
  console.log(`[試跑] 主旨：${subject}\n${body}`);
  fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2));
  process.exit(0);
}

const key = process.env.BUTTONDOWN_API_KEY;
if (!key) { console.error('缺少 BUTTONDOWN_API_KEY'); process.exit(1); }
if (publish <= now) { console.error('預定寄出時間已過，停止，避免立刻寄出。'); process.exit(1); }

const res = await fetch('https://api.buttondown.com/v1/emails', {
  method: 'POST',
  headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json', 'X-Buttondown-Live-Dangerously': 'true' },
  body: JSON.stringify({ subject, body, status: 'scheduled', publish_date: publish.toISOString() }),
});
const text = await res.text();
if (!res.ok) { console.error(`Buttondown 回應 ${res.status}：${text.slice(0, 500)}`); process.exit(1); }
const email = JSON.parse(text);
record.status = 'scheduled';
record.id = email.id;
record.url = email.absolute_url || `https://buttondown.com/${cfg.buttondownUser}/archive`;
fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2));

const issuesFile = path.join(root, 'data', 'issues.json');
let issues = [];
try { issues = JSON.parse(fs.readFileSync(issuesFile, 'utf8')); } catch {}
issues = [{ date: twToday, subject, url: record.url }, ...issues.filter((x) => x.date !== twToday)];
fs.writeFileSync(issuesFile, JSON.stringify(issues, null, 2));
console.log(`已排程：${subject}，台灣時間 12:00 寄出`);
