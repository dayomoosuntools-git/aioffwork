// 電子報（名稱在 site.config.json 的 newsletterName）：每週二一封，彙整最近 7 天文章，在 Buttondown 存成草稿；程式不寄出、不排程，由大有自己看過再寄（大有 12/25）
// 用法：node scripts/newsletter.mjs [--dry-run] [--force]
// 需要環境變數 BUTTONDOWN_API_KEY（由使用者存在 GitHub Secrets，程式不會印出）
import fs from 'node:fs';
import path from 'node:path';
import { parsePost, phrases, tie } from '../src/md.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const args = new Set(process.argv.slice(2));
const dry = args.has('--dry-run');
const force = args.has('--force');

const FIRST_ISSUE = '2026-12-22'; // 12/17 寄出的是第 1 期（12/22 那期沒寄出），所以 12/29 是第 2 期，之後每週加一
// --date=YYYY-MM-DD 只在試跑時用，模擬某一天產生的內容
const dateArg = [...args].find((a) => a.startsWith('--date='));
// ISSUE_DATE：指定要做哪一天那期的草稿
const reissue = /^\d{4}-\d{2}-\d{2}$/.test(process.env.ISSUE_DATE || '') ? process.env.ISSUE_DATE : '';
const now = dry && dateArg ? new Date(`${dateArg.slice(7)}T03:00:00Z`) : reissue ? new Date(`${reissue}T03:00:00Z`) : new Date();
const twToday = new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10);
const dayDiff = Math.round((Date.parse(twToday) - Date.parse(FIRST_ISSUE)) / 86400e3);
// 要暫停自動寄時，把 site.config 的 newsletterPaused 改 true
if (cfg.newsletterPaused && !force) { console.log('電子報暫停中，不建草稿。'); process.exit(0); }
if (!force && (dayDiff < 0 || dayDiff % cfg.newsletterEveryDays !== 0)) {
  console.log(`${twToday} 不是出刊日，略過。`);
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
  .slice(0, 3); // 每期 2–3 則，只放精華（大有 12/25）；不放進電子報的文章標 newsletter: no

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
// 收件匣主旨下面那行預覽文字，寫本期最強的特色；Buttondown 的 description 就是 preheader（大有 12/25）
const preheader = top.preheader || top.summary;
const label = { work: '工作', life: '生活' };

// 「有話聊」：每期都有。letters/YYYY-MM-DD.md 有大有的話就放；沒有就放固定的邀請讀者回信短句，不替他編話
const HELLO = '嗨，我是大有，'; // 固定開場，後面直接接他的話（大有 12/25）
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
if (letter && !letter.startsWith('嗨')) letter = HELLO + letter;
const letterHtml = letter
  ? letter.split(/\n\s*\n/).map((para) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.75;text-wrap:pretty;color:${C.text};">${esc(para.trim()).replace(/\n/g, '<br>')}</p>`).join('')
  : `<p style="margin:0 0 12px;font-size:16px;line-height:1.75;text-wrap:pretty;color:${C.text};">你最近用 AI 有什麼新發現，或卡在哪裡？回覆這封信告訴我們，下一期的有話聊可能就聊你的問題。</p>`;
// 顏色元素用圖片：Gmail 深色模式不會反轉圖片顏色（大有 12/17 決定）
const IMG = `${cfg.baseUrl}/nl`;
const V = 6; // 圖片改了就加 1，避免信箱快取舊圖
// 主打文章不放標籤，有話聊之後直接接它的圖和標題（大有 12/25 看完預覽）；其他每則卡片：黃底小標籤 → 橫幅圖 → 標題 → 60–80 字摘要 → 查看更多；圖、標題、按鈕都連到網站全文（大有 12/25）
const TAG = { video: ['AI 影音', 57], new: ['新功能', 55], work: ['工作', 44], life: ['生活', 44] };
const pill = (p) => { const k = TAG[p.tag] ? p.tag : p.category === 'life' ? 'life' : 'work'; const [t, w] = TAG[k]; return `<img src="${IMG}/tag-${k}.png?v=${V}" width="${w}" height="24" alt="${t}" style="display:block;width:${w}px;height:24px;border:0;">`; };
const nb = (t) => `<span style="white-space:nowrap;">${t}</span>`;
// 只留一層外框，圖片貼齊卡片左右，文字內距 12px（大有 12/25：不要層層包、文章變窄）
const PAD = 12;
const box = (inner) => `<tr><td style="padding:0 0 16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.card};border:1px solid ${C.line};border-radius:12px;border-collapse:separate;">${inner}</table></td></tr>`;
const row = (pad, html) => `<tr><td style="padding:${pad};">${html}</td></tr>`;
const card = (p) => { const url = `${cfg.baseUrl}/posts/${p.slug}.html`; const pic = p.mail_image || p.image; const main = p === top; return box([
  main ? '' : row(`${PAD}px ${PAD}px 10px`, pill(p)),
  pic ? row('0', `<a href="${url}" style="display:block;text-decoration:none;"><img src="${cfg.baseUrl}/${pic}" width="598" alt="${esc(p.image_alt || p.title)}" style="display:block;width:100%;height:auto;border:0;${main ? 'border-radius:11px 11px 0 0;' : ''}"></a>`) : '',
  row(`${pic && p.image_credit ? 6 : 12}px ${PAD}px 16px`, `${pic && p.image_credit ? `<p style="margin:0 0 12px;font-size:12px;line-height:1.5;color:${C.muted};">${esc(p.image_credit)}</p>` : ''}
<p style="margin:0 0 8px;font-size:21px;line-height:1.45;font-weight:700;text-wrap:balance;"><a href="${url}" style="color:${C.ink};text-decoration:none;">${phrases(tie(esc(p.title)))}</a></p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.75;text-wrap:pretty;color:${C.text};">${tie(esc(p.summary))}</p>
<a href="${url}" style="display:inline-block;text-decoration:none;"><img src="${IMG}/button-more.png?v=${V}" width="110" height="42" alt="查看更多" style="display:block;width:110px;height:42px;border:0;"></a>`),
].join('')); };
const link = (href, text) => `<a href="${href}" style="color:${C.muted};text-decoration:underline;">${text}</a>`;

// 外層不加底色、不內縮：Gmail 已有左右邊距，再包一層會讓內文變窄（12/17 實寄問題）
const body = [
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};"><tr><td align="center" style="padding:0;background:${C.page};font-family:${FONT};">`,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">`,
  // 版頭：方形頻道 logo＋電子報名稱、期數日期，下面一句完整標題，再接有話聊（大有 12/25）
  `<tr><td style="padding:6px 4px 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;"><tr><td width="56" style="padding:0 12px 0 0;vertical-align:middle;"><img src="${IMG}/logo-dayo.png?v=${V}" width="56" height="56" alt="大有牧森" style="display:block;width:56px;height:56px;border:0;border-radius:8px;"></td><td style="vertical-align:middle;"><p style="margin:0 0 2px;font-size:20px;line-height:1.35;font-weight:800;color:${C.ink};">${esc(cfg.newsletterName)}</p><p style="margin:0;font-size:13px;line-height:1.5;color:${C.muted};">${nb(`第&nbsp;${issueNo}&nbsp;期`)}・${nb(`${m}/${d}（${week}）`)}</p></td></tr></table><p style="margin:0 0 10px;font-size:25px;line-height:1.4;font-weight:800;text-wrap:balance;color:${C.ink};">${top.headline ? esc(top.headline).split(/(?<=，)/).map(nb).join('') : topics.map((t) => nb(esc(t))).join('、')}</p></td></tr>`,
  // 有話聊：小標籤下面直接是大有的話，再來就是文章（大有 12/25）
  box(row(`${PAD}px ${PAD}px 4px`, `<img src="${IMG}/tag-letter.png?v=${V}" width="55" height="24" alt="有話聊" style="display:block;width:55px;height:24px;border:0;margin:0 0 10px;">${letterHtml}`)),
  ...posts.map(card),
  `<tr><td style="padding:2px 0 14px;text-align:center;font-size:15px;"><a href="${cfg.baseUrl}/" style="color:${C.ink};font-weight:700;text-decoration:underline;">更多文章在 AI Off Work 網站</a></td></tr>`,
  // 轉寄＋選品
  `<tr><td style="padding:10px 0 22px;text-align:center;"><p style="margin:0 0 14px;font-size:15px;color:${C.text};">覺得有用，轉寄給同事吧。</p><p style="margin:0;font-size:15px;font-weight:700;color:${C.ink};">大有牧森選品</p><p style="margin:4px 0 0;font-size:14px;color:${C.muted};">有話聊，把腦袋與生活的好康都給你</p></td></tr>`,
  // 頁尾：期數與日期改到這裡的小字
  `<tr><td style="padding:18px 0 8px;border-top:1px solid ${C.line};font-size:13px;line-height:1.9;color:${C.muted};text-align:center;"><strong style="color:${C.ink};">${esc(cfg.newsletterName)}</strong><br>${link(`${cfg.baseUrl}/archive.html`, '過往文章')} · ${link(`https://buttondown.com/${cfg.buttondownUser}/archive`, '電子報存檔')} · ${link(`${cfg.baseUrl}/feed.xml`, 'RSS')}</td></tr>`,
  // 找到大有：平台圖示＋完整網址（大有 12/17）
  `<tr><td align="center" style="padding:4px 0 6px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${[
    ['icon-youtube', 'YouTube', 'https://www.youtube.com/@austinchou888', 'https://www.youtube.com/@austinchou888'],
    ['icon-instagram', 'Instagram', 'https://www.instagram.com/austinchou_eyes', 'https://www.instagram.com/austinchou_eyes'],
    ['icon-mail', '合作信箱', 'mailto:dayomoosun.studio@gmail.com', 'dayomoosun.studio@gmail.com'],
  ].map(([icon, alt, href, text]) => `<tr><td style="padding:4px 8px 4px 0;vertical-align:middle;"><img src="${IMG}/${icon}.png?v=${V}" width="20" height="20" alt="${alt}" style="display:block;width:20px;height:20px;border:0;"></td><td style="padding:4px 0;vertical-align:middle;font-size:13px;line-height:1.4;white-space:nowrap;">${link(href, text)}</td></tr>`).join('')}</table></td></tr>`,
  `<tr><td style="padding:6px 0 10px;font-size:13px;color:${C.muted};text-align:center;">© 2026 大有牧森</td></tr>`,
  `</table></td></tr></table>`,
].join('\n');

const record = { date: twToday, issue: issueNo, subject, preheader, posts: posts.map((p) => p.slug), status: dry ? 'dry-run' : 'pending' };
fs.mkdirSync(path.join(root, 'newsletter'), { recursive: true });
fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.md`), `# ${subject}\n\n${twToday} 這期草稿，由大有自己寄出\n\n${body}\n`);

if (dry) {
  console.log(`[試跑] 主旨：${subject}\n${body}`);
  fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify({ ...record, body }, null, 2));
  process.exit(0);
}

const key = process.env.BUTTONDOWN_API_KEY;
if (!key) { console.error('缺少 BUTTONDOWN_API_KEY'); process.exit(1); }

// 存草稿前確認每篇文章頁都已上線。沒上線就觸發重建、每分鐘再查，最多 20 次；還是不行就不建草稿
const missing = async () => {
  const bad = [];
  for (const p of posts) {
    const r = await fetch(`${cfg.baseUrl}/posts/${p.slug}.html?check=${Date.now()}`, { method: 'GET', redirect: 'follow' }).catch(() => null);
    if (!r || r.status !== 200) bad.push(p.slug);
  }
  return bad;
};
// 提前存草稿：出刊日還沒到，文章頁當天才會上線，這裡不檢查；寄出前一定要先確認三篇都打得開（大有 12/25 同意先存草稿）
const early = Date.parse(`${twToday}T00:00:00+08:00`) > Date.now();
if (early) console.log(`${twToday} 還沒到，先存草稿。文章頁當天才上線，寄出前要先確認打得開。`);
let bad = early ? [] : await missing();
if (bad.length && process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
  console.log(`文章頁還沒上線（${bad.length} 篇），觸發網站重建`);
  await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/actions/workflows/deploy.yml/dispatches`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ ref: 'main' }),
  }).catch(() => {});
}
for (let i = 0; bad.length && i < 20; i++) { await new Promise((r) => setTimeout(r, 60e3)); bad = await missing(); }
if (bad.length) {
  record.status = 'blocked';
  record.reason = `文章頁沒上線，不建草稿：${bad.join(', ')}`;
  fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2));
  console.error(record.reason);
  process.exit(1);
}

// 防重複：同主旨的信已經在草稿、排程或寄出紀錄裡就不再建
const existing = await fetch('https://api.buttondown.com/v1/emails?ordering=-creation_date&page_size=50', { headers: { Authorization: `Token ${key}` } }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
if (!existing) { console.error('讀不到 Buttondown 現有的信，先停止，避免重複建立'); process.exit(1); }
const dup = (existing.results || []).find((e) => e.subject === subject);
if (dup) { console.log(`Buttondown 已經有這封（${dup.id}，狀態 ${dup.status}），不重複建`); process.exit(0); }

// 只存草稿：status 固定 draft、不帶寄出時間，也不帶 Buttondown 允許寄出的標頭
const res = await fetch('https://api.buttondown.com/v1/emails', {
  method: 'POST',
  headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
  // Classic 模板：不加 Modern 的大標題、日期、轉寄提示與外框，也不覆蓋我們的段距（免費方案沒有無框模板）
  body: JSON.stringify({ subject, description: preheader, body, status: 'draft', template: 'classic' }),
});
const text = await res.text();
if (!res.ok) { console.error(`Buttondown 回應 ${res.status}：${text.slice(0, 500)}`); process.exit(1); }
const email = JSON.parse(text);
if (email.status !== 'draft') { console.error(`狀態不是草稿（${email.status}），請立刻到 Buttondown 檢查`); process.exit(1); }
record.status = 'draft';
record.id = email.id;
fs.writeFileSync(path.join(root, 'newsletter', `${twToday}.json`), JSON.stringify(record, null, 2));

console.log(`已存成草稿，沒有寄出也沒有排程：${subject}`);
