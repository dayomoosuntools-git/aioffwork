// 大有週報：每週二一封（大有 12/19 定：週二 12:00），彙整最近 7 天文章，排程在台灣時間 12:00 寄出（10:00 會先發預覽通知）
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

const FIRST_ISSUE = '2026-12-22'; // 週報第 1 期（12/17 那封是改週報前的試刊）
// --date=YYYY-MM-DD 只在試跑時用，模擬某一天產生的內容
const dateArg = [...args].find((a) => a.startsWith('--date='));
// ISSUE_DATE：大有要求重寄某一期時用，只在馬上寄時有效
const reissue = (process.env.SEND_NOW === 'true' || process.env.SEND_NOW === '1') && /^\d{4}-\d{2}-\d{2}$/.test(process.env.ISSUE_DATE || '') ? process.env.ISSUE_DATE : '';
const now = dry && dateArg ? new Date(`${dateArg.slice(7)}T03:00:00Z`) : reissue ? new Date(`${reissue}T03:00:00Z`) : new Date();
const twToday = new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10);
const dayDiff = Math.round((Date.parse(twToday) - Date.parse(FIRST_ISSUE)) / 86400e3);
// 要暫停自動寄時，把 site.config 的 newsletterPaused 改 true
if (cfg.newsletterPaused && !force) { console.log('電子報暫停中，不排程。'); process.exit(0); }
if (!force && (dayDiff < 0 || dayDiff % cfg.newsletterEveryDays !== 0)) {
  console.log(`${twToday} 不是寄送日，略過。`);
  process.exit(0);
}

// 收最近 7 天的文章；週報第 1 期另含 12/17 的 Astra 主題（大有 12/19）
const from = [new Date(Date.parse(twToday) - (cfg.newsletterEveryDays - 1) * 86400e3).toISOString().slice(0, 10), '2026-12-17'].sort().pop(); // 12/15 上線那批不進電子報
const posts = fs.readdirSync(path.join(root, 'posts')).filter((f) => f.endsWith('.md')).map((f) => {
  const { meta } = parsePost(fs.readFileSync(path.join(root, 'posts', f), 'utf8'));
  return { ...meta, slug: f.replace(/\.md$/, '') };
}).filter((p) => p.draft !== 'true' && p.newsletter !== 'no' && p.date >= from && p.date <= twToday)
  .sort((a, b) => (a.date + (a.order || '0')).localeCompare(b.date + (b.order || '0')))
  .sort((a, b) => (b.featured === 'yes') - (a.featured === 'yes')) // 本期主打排第一
  .slice(0, 5); // 每期最多 5 則，最好 3–4 則（大有 12/19）；不放進電子報的文章標 newsletter: no

if (posts.length === 0) {
  console.log('這週沒有新文章，不寄。');
  process.exit(0);
}

const [y, m, d] = twToday.split('-').map(Number);
const issueNo = Math.floor(Math.max(dayDiff, 0) / cfg.newsletterEveryDays) + 1;
const top = posts.find((p) => p.featured === 'yes') || posts.find((p) => p.category === 'work') || posts[0];
// 主旨要吸引點擊、不能跟信裡標題一樣（大有 12/19）：主打文章的 hook，沒有就用它的標題
const subject = top.hook || top.title;
// 信件最上方標題：本期前 3 個主題＋第幾期（大有 12/19）
const topics = posts.slice(0, 3).map((p) => p.topic || p.title);
// 標題要像一句話，寫在主打文章的 headline（大有 12/19）；沒寫才退回主題清單
const label = { work: '工作', life: '生活' };

// 「有話聊」：每期都有。letters/YYYY-MM-DD.md 有大有的話就放；沒有就放固定的邀請讀者回信短句，不替他編話
let letter = '';
try { letter = fs.readFileSync(path.join(root, 'letters', `${twToday}.md`), 'utf8').trim(); } catch {}

// 讀者看的只放對他有用的；官方查核、台灣可用是內部標準，不秀在信裡（大有 12/19）
// 信件版型：表格＋行內樣式（信件 App 相容），最寬 600px，手機自動縮
// 斷行：段落加 CSS Text Level 4 的 text-wrap:pretty、標題加 balance（iPhone 郵件等 WebKit 支援，不支援的信件 App 照常換行）
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// 大有 12/17：淺色不刺眼，底色用很淡的鵝黃、區塊用很淡的灰、黑字
const C = { ink: '#111111', text: '#1a1a1a', muted: '#6b6b6b', line: '#e2e2de', page: '#fffcf0', card: '#f4f4f2', black: '#111111', yellow: '#ffe14d' };
const FONT = "-apple-system,BlinkMacSystemFont,'PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif";
const week = ['日', '一', '二', '三', '四', '五', '六'][new Date(`${twToday}T00:00:00Z`).getUTCDay()];
const letterHtml = letter
  ? letter.split(/\n\s*\n/).map((para) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.75;text-wrap:pretty;color:${C.text};">${esc(para.trim()).replace(/\n/g, '<br>')}</p>`).join('')
  : `<p style="margin:0;font-size:16px;line-height:1.75;text-wrap:pretty;color:${C.text};">這一期大有沒有留話。你最近用 AI 有什麼新發現，或卡在哪裡？回覆這封信告訴我們，下一期的有話聊可能就聊你的問題。</p>`;
// 顏色元素用圖片：Gmail 深色模式不會反轉圖片顏色（大有 12/17 決定）
const IMG = `${cfg.baseUrl}/nl`;
const V = 4; // 圖片改了就加 1，避免信箱快取舊圖
const pill = (cat) => `<img src="${IMG}/tag-${cat === 'life' ? 'life' : 'work'}.png?v=${V}" width="44" height="24" alt="${label[cat] || ''}" style="display:inline-block;width:44px;height:24px;border:0;vertical-align:middle;">`;
const nb = (t) => `<span style="white-space:nowrap;">${t}</span>`;
const card = (p, i) => `<tr><td style="padding:0 0 14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.card};border:1px solid ${C.line};border-radius:12px;border-collapse:separate;"><tr><td style="padding:16px;">
<p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:${C.muted};">${pill(p.category)}${p.featured === 'yes' ? `&nbsp;&nbsp;${nb('本期主題')}` : ''}</p>
<p style="margin:0 0 8px;font-size:19px;line-height:1.45;font-weight:700;text-wrap:balance;color:${C.ink};">${esc(p.title)}</p>
<p style="margin:0 0 14px;font-size:15px;line-height:1.75;text-wrap:pretty;color:${C.text};">${esc(p.summary)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td><a href="${cfg.baseUrl}/posts/${p.slug}.html" style="display:inline-block;text-decoration:none;"><img src="${IMG}/button.png?v=${V}" width="126" height="42" alt="看做法與指令" style="display:block;width:126px;height:42px;border:0;"></a></td></tr></table>
</td></tr></table></td></tr>`;
const link = (href, text) => `<a href="${href}" style="color:${C.muted};text-decoration:underline;">${text}</a>`;

// 外層不加底色、不內縮：Gmail 已有左右邊距，再包一層會讓內文變窄（12/17 實寄問題）
const body = [
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};"><tr><td align="center" style="padding:0;background:${C.page};font-family:${FONT};">`,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">`,
  // 標題區：第幾期＋本期幾大主題，下面再接有話聊（大有 12/19）
  `<tr><td style="padding:6px 2px 22px;"><img src="${IMG}/badge-weekly.png?v=${V}" width="100" height="30" alt="大有週報" style="display:block;width:100px;height:30px;border:0;margin:0 0 12px;"><p style="margin:0 0 10px;font-size:13px;line-height:1.6;letter-spacing:1px;color:${C.muted};">${nb(cfg.name)}・${nb(`第&nbsp;${issueNo}&nbsp;期`)}・${nb(`${m}/${d}（${week}）`)}</p><p style="margin:0 0 10px;font-size:25px;line-height:1.4;font-weight:800;text-wrap:balance;color:${C.ink};">${top.headline ? esc(top.headline).split(/(?<=，)/).map(nb).join('') : topics.map((t) => nb(esc(t))).join('、')}</p></td></tr>`,
  // 有話聊：黃底標題＋黑框；內文不墊圖：墊圖時 Gmail 深色模式字變淺、底不變，看不到（大有 12/19）
  `<tr><td style="padding:0 0 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.card};border:2px solid ${C.black};border-radius:12px;border-collapse:separate;"><tr><td style="padding:0;background:${C.yellow};border-bottom:2px solid ${C.black};border-radius:10px 10px 0 0;"><img src="${IMG}/letter-title.png?v=${V}" width="420" alt="有話聊：真人跟你講講話" style="display:block;width:100%;max-width:420px;height:auto;border:0;"></td></tr><tr><td style="padding:16px 16px 6px;background:${C.card};border-radius:0 0 10px 10px;">${letterHtml}</td></tr></table></td></tr>`,
  // 本期內容
  `<tr><td style="padding:0 2px 10px;"><p style="margin:0;font-size:14px;font-weight:700;letter-spacing:1px;color:${C.muted};">本期 ${posts.length} 招</p></td></tr>`,
  ...posts.map(card),
  // 轉寄＋選品
  `<tr><td style="padding:10px 0 22px;text-align:center;"><p style="margin:0 0 14px;font-size:15px;color:${C.text};">覺得有用，轉寄給同事吧。</p><p style="margin:0;font-size:15px;font-weight:700;color:${C.ink};">大有牧森選品</p><p style="margin:4px 0 0;font-size:14px;color:${C.muted};">有話聊，把腦袋與生活的好康都給你</p></td></tr>`,
  // 頁尾：期數與日期改到這裡的小字
  `<tr><td style="padding:18px 0 8px;border-top:1px solid ${C.line};font-size:13px;line-height:1.9;color:${C.muted};text-align:center;"><strong style="color:${C.ink};">${cfg.name}</strong>｜${cfg.tagline}<br>${nb(`第&nbsp;${issueNo}&nbsp;期`)}・${nb(`${y}/${m}/${d}（${week}）`)}<br>${link(`${cfg.baseUrl}/archive.html`, '過往文章')} · ${link(`https://buttondown.com/${cfg.buttondownUser}/archive`, '電子報存檔')} · ${link(`${cfg.baseUrl}/feed.xml`, 'RSS')}</td></tr>`,
  // 找到大有：平台圖示＋完整網址（大有 12/17）
  `<tr><td align="center" style="padding:4px 0 6px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${[
    ['icon-youtube', 'YouTube', 'https://www.youtube.com/@austinchou888', 'https://www.youtube.com/@austinchou888'],
    ['icon-instagram', 'Instagram', 'https://www.instagram.com/austinchou_eyes', 'https://www.instagram.com/austinchou_eyes'],
    ['icon-mail', '合作信箱', 'mailto:dayomoosun.studio@gmail.com', 'dayomoosun.studio@gmail.com'],
  ].map(([icon, alt, href, text]) => `<tr><td style="padding:4px 8px 4px 0;vertical-align:middle;"><img src="${IMG}/${icon}.png?v=${V}" width="20" height="20" alt="${alt}" style="display:block;width:20px;height:20px;border:0;"></td><td style="padding:4px 0;vertical-align:middle;font-size:13px;line-height:1.4;white-space:nowrap;">${link(href, text)}</td></tr>`).join('')}</table></td></tr>`,
  `<tr><td style="padding:6px 0 10px;font-size:13px;color:${C.muted};text-align:center;">© 2026 大有牧森</td></tr>`,
  `</table></td></tr></table>`,
].join('\n');

// 台灣 12:00 = UTC 04:00
// SEND_NOW=1：大有要求重寄時用，3 分鐘後寄出（寄前會確認收件人只有 1 位）
const sendNow = process.env.SEND_NOW === 'true' || process.env.SEND_NOW === '1';
const publish = sendNow ? new Date(Date.now() + 3 * 60e3) : new Date(`${twToday}T04:00:00Z`);
const record = { date: twToday, issue: issueNo, subject, posts: posts.map((p) => p.slug), publish_date: publish.toISOString(), status: dry ? 'dry-run' : 'pending' };
fs.mkdirSync(path.join(root, 'newsletter'), { recursive: true });
fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.md`), `# ${subject}\n\n預計寄出：台灣時間 ${twToday} 12:00\n\n${body}\n`);

if (dry) {
  console.log(`[試跑] 主旨：${subject}\n${body}`);
  fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify({ ...record, body }, null, 2));
  process.exit(0);
}

const key = process.env.BUTTONDOWN_API_KEY;
if (!key) { console.error('缺少 BUTTONDOWN_API_KEY'); process.exit(1); }
if (publish <= now) { console.error('預定寄出時間已過，停止，避免立刻寄出。'); process.exit(1); }

// 寄出前確認每篇文章頁都已上線（12/17 08:05 重建才會上架）。沒上線就觸發重建、每分鐘再查，最多 20 次；還是不行就不排程
const missing = async () => {
  const bad = [];
  for (const p of posts) {
    const r = await fetch(`${cfg.baseUrl}/posts/${p.slug}.html?check=${Date.now()}`, { method: 'GET', redirect: 'follow' }).catch(() => null);
    if (!r || r.status !== 200) bad.push(p.slug);
  }
  return bad;
};
let bad = await missing();
if (bad.length && process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  console.log(`文章頁還沒上線（${bad.length} 篇），觸發網站重建`);
  await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/deploy.yml/dispatches`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ ref: 'main' }),
  }).catch(() => {});
}
for (let i = 0; bad.length && i < 20; i++) { await new Promise((r) => setTimeout(r, 60e3)); bad = await missing(); }
if (bad.length) {
  record.status = 'blocked';
  record.reason = `文章頁沒上線，不寄：${bad.join(', ')}`;
  fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2));
  console.error(record.reason);
  process.exit(1);
}

// 重寄前確認會收到信的訂閱者只有 1 位，不是就停（log 公開，只印類型數量與遮罩信箱）
if (sendNow) {
  const r = await fetch('https://api.buttondown.com/v1/subscribers?type=regular&type=premium&type=gifted&type=trialed&type=unpaid&type=past_due', { headers: { Authorization: `Token ${key}` } });
  const j = r.ok ? await r.json() : null;
  const list = j?.results || [];
  console.log(`會收信的訂閱者：${j?.count ?? '無法讀取'} 位`, list.map((x) => `${x.type}:${String(x.email_address).replace(/^(.).*@/, '$1***@')}`).join(', '));
  if (!j || j.count !== 1) { record.status = 'blocked'; record.reason = '重寄前訂閱者不是剛好 1 位，停止'; fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2)); console.error(record.reason); process.exit(1); }
}

// 防重複：同一個寄出時間已經有排程中的信就不再排（手動觸發後，延遲的定時排程又跑時用）
const existing = await fetch('https://api.buttondown.com/v1/emails?status=scheduled', { headers: { Authorization: `Token ${key}` } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
if (!existing) { console.error('無法確認是否已排程，為避免重複寄送先停止'); process.exit(1); }
const dup = (existing.results || []).find((e) => e.subject === subject || (e.publish_date && Date.parse(e.publish_date) === publish.getTime()));
if (dup) { console.log(`今天這期已排程（${dup.id}），不重複排`); process.exit(0); }

const res = await fetch('https://api.buttondown.com/v1/emails', {
  method: 'POST',
  headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json', 'X-Buttondown-Live-Dangerously': 'true' },
  // Classic 模板：不加 Modern 的大標題、日期、轉寄提示與外框，也不覆蓋我們的段距（免費方案沒有無框模板）
  body: JSON.stringify({ subject, body, status: 'scheduled', publish_date: publish.toISOString(), template: 'classic' }),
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
