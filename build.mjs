// AI Off Work 網站建置：把 posts/*.md 轉成報紙式靜態網站，輸出到 dist/
import fs from 'node:fs';
import path from 'node:path';
import { figure, mdToHtml, parsePost, phrases, tie } from './src/md.mjs';

const root = path.dirname(new URL(import.meta.url).pathname);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const dist = path.join(root, 'dist');
const B = cfg.basePath || '';
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'posts'), { recursive: true });

// 樣式檔加版本號，改版後手機不會讀到舊的樣式
const ASSET_V = (await import('node:crypto')).createHash('md5').update(fs.readFileSync(new URL('./src/styles.css', import.meta.url))).update(fs.readFileSync(new URL('./src/app.js', import.meta.url))).digest('hex').slice(0, 8);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 品牌名不拆開，其餘交給瀏覽器依中文排版規則斷行
const BRANDLINE = '<span class="nw">大有牧森選品</span>｜有話聊，把腦袋與生活的好康都給你';
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const CAT = { work: '工作', life: '生活' };

function twDate(d) {
  const [y, m, day] = d.split('-').map(Number);
  const w = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${y} 年 ${m} 月 ${day} 日 星期${WEEK[w]}`;
}
function shortDate(d) { const [, m, day] = d.split('-').map(Number); return `${m}/${day}`; }

function loadPosts() {
  const dir = path.join(root, 'posts');
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const { meta, body } = parsePost(fs.readFileSync(path.join(dir, f), 'utf8'));
    const slug = f.replace(/\.md$/, '');
    for (const k of ['title', 'date', 'category', 'summary', 'source_name', 'source_url']) {
      if (!meta[k]) throw new Error(`${f} 缺少 ${k}`);
    }
    if (!/^https:\/\//.test(meta.source_url)) throw new Error(`${f} 的來源網址必須是 https`);
    return { ...meta, slug, body, html: mdToHtml(body, B), url: `${B}/posts/${slug}.html`, path: `/posts/${slug}.html` };
  }).filter((p) => p.draft !== 'true')
    .sort((a, b) => (b.date + (b.order || '0')).localeCompare(a.date + (a.order || '0')));
}

// 只顯示台北時間今天（含）以前的文章：每週一批，週二（電子報日）上架
const twNow = process.env.BUILD_DATE || new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const allPosts = loadPosts();
const posts = allPosts.filter((p) => p.date <= twNow);
let stats = { subscribers: null, updated: null };
try { stats = JSON.parse(fs.readFileSync(path.join(root, 'data', 'stats.json'), 'utf8')); } catch {}
let issues = [];
try { issues = JSON.parse(fs.readFileSync(path.join(root, 'data', 'issues.json'), 'utf8')); } catch {}

const today = posts[0]?.date || new Date().toISOString().slice(0, 10);
const todayCount = posts.filter((p) => p.date === today).length;

function layout({ title, desc, body, canonical, image }) {
  return `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">${image ? `
<meta property="og:image" content="${cfg.baseUrl}/${esc(image)}">
<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="canonical" href="${cfg.baseUrl}${canonical}">
<link rel="alternate" type="application/rss+xml" title="${esc(cfg.name)}" href="${B}/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${B}/styles.css?v=${ASSET_V}">
</head>
<body>
${body}
<script src="${B}/app.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}

function masthead(compact = false) {
  return `<header class="masthead${compact ? ' compact' : ''}">
  <div class="topline"><span>${twDate(today)}</span><span>每週二更新</span></div>
  <a class="brand" href="${B}/"><span class="name">${esc(cfg.name)}</span><span class="sub">${esc(cfg.tagline)}</span></a>
  <nav class="sections"><a href="${B}/#work">工作</a><a href="${B}/#life">生活</a><a href="${B}/archive.html">過往文章</a><a href="${B}/#subscribe" class="cta">免費訂閱</a></nav>
</header>`;
}

const NL = `<span style="white-space:nowrap">${esc(cfg.newsletterName)}</span>`; // 電子報名稱不拆行

function subscribeBox() {
  return `<section class="subscribe" id="subscribe">
  <h2>每週跟上好用的 AI 趨勢</h2>
  <p>不用每天上網追。${NL}每週二整理最值得試的 AI 新工具與新功能，3 分鐘讀完。</p>
  <form action="https://buttondown.com/api/emails/embed-subscribe/${cfg.buttondownUser}" method="post" class="form">
    <label for="bd-email" class="sr">你的 Email</label>
    <input type="email" name="email" id="bd-email" placeholder="輸入你的 Email" required>
    <input type="hidden" value="1" name="embed">
    <button type="submit">訂閱</button>
  </form>
  <p class="brandline">${BRANDLINE}</p>
  <p class="fine">隨時可一鍵退訂，信箱只用來寄電子報。</p>
</section>`;
}

// 文章頁跟電子報同一個樣子：方形 logo＋電子報名稱、期數日期（大有 12/27：點開也要是淺色、跟電子報整合）
const ISSUE2 = Date.parse('2026-12-29'); // 第 2 期，之後每週加一；更早的文章沒有對應的期數
const issueOf = (d) => { const w = (Date.parse(d) - ISSUE2) / (7 * 86400e3); return Number.isInteger(w) && w >= 0 ? w + 2 : 0; };
function mailhead(p) {
  const no = issueOf(p.date), w = WEEK[new Date(`${p.date}T00:00:00Z`).getUTCDay()];
  return `<header class="mailhead"><a class="who" href="${B}/"><img src="${B}/nl/logo-dayo.png" width="56" height="56" alt="大有牧森"><span><strong>${esc(cfg.newsletterName)}</strong><small>${no ? `第 ${no} 期・` : ''}${shortDate(p.date)}（${w}）</small></span></a><a class="join" href="#subscribe">免費訂閱</a></header>`;
}
const TAG = { video: 'AI 影音', new: '新功能' };
const pill = (p) => `<span class="pill">${TAG[p.tag] || CAT[p.category] || ''}</span>`;
// 文章底部放同一期的其他內容：有話聊全文＋其他文章，樣子跟信裡的卡片一樣
function mailcard(p) {
  return `<article class="mcard"><a class="pic" href="${p.url}">${clip(p) || (p.image ? `<img src="${B}/${esc(p.image)}" alt="${esc(p.image_alt || '')}" loading="lazy">` : '')}</a><div>${pill(p)}<h3><a href="${p.url}">${phrases(tie(esc(p.title)))}</a></h3><p>${tie(esc(p.summary))}</p><a class="go" href="${p.url}">查看更多</a></div></article>`;
}
function sameIssue(p) {
  const no = issueOf(p.date);
  if (!no) return '';
  const others = posts.filter((x) => x.date === p.date && x !== p && x.newsletter !== 'no').sort((a, b) => (a.order || '0').localeCompare(b.order || '0'));
  let letter = '';
  try { letter = fs.readFileSync(path.join(root, 'letters', `${p.date}.md`), 'utf8').trim(); } catch {}
  return `<section class="issue"><h2>這一期週報還有</h2>${others.map(mailcard).join('')}${letter ? `<div class="mcard letter"><div><span class="pill">有話聊</span>${letter.split(/\n\s*\n/).map((t) => `<p>${esc(t.trim())}</p>`).join('')}</div></div>` : ''}</section>`;
}

function footer() {
  return `<footer class="footer">
  <p><strong>${esc(cfg.name)}</strong>｜${esc(cfg.tagline)}</p>
  <p><a href="${B}/archive.html">過往文章</a> · <a href="https://buttondown.com/${cfg.buttondownUser}/archive" target="_blank" rel="noopener">電子報存檔</a> · <a href="${B}/feed.xml">RSS</a></p>
  <p>找到大有：<a href="https://www.youtube.com/@austinchou888" target="_blank" rel="noopener">YouTube @austinchou888</a> · <a href="https://www.instagram.com/austinchou_eyes" target="_blank" rel="noopener">IG @austinchou_eyes</a> · <a href="mailto:dayomoosun.studio@gmail.com">合作信箱</a></p>
  <p class="copy">© 2026 大有牧森</p>
</footer>`;
}

function tags(p) {
  return `<span class="kicker ${esc(p.category)}">${CAT[p.category] || ''}</span>`; // 台灣可用是內部標準，不秀給讀者（大有 12/19）
}

// 會動的橫幅：無聲循環，點一下暫停；沒辦法播放時顯示封面圖
function clip(p, credit = '') {
  if (!p.video) return '';
  const v = `<video class="clip" src="${B}/${esc(p.video)}" poster="${B}/${esc(p.image)}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(p.image_alt || p.title)}"></video>`;
  return credit ? `<figure class="shot">${v}<figcaption>${esc(credit)}，點畫面可以暫停</figcaption></figure>` : v;
}

function card(p, cls = '') {
  return `<article class="card ${cls}">${p.image ? `
  <a class="thumb" href="${p.url}">${clip(p) || `<img src="${B}/${esc(p.image)}" alt="" loading="lazy" width="1200" height="675">`}</a>` : ''}
  <div class="meta">${tags(p)}<time datetime="${p.date}">${shortDate(p.date)}</time></div>
  <h3><a href="${p.url}">${phrases(tie(esc(p.title)))}</a></h3>
  <p>${tie(esc(p.summary))}</p>
  ${p.tool ? `<p class="tool">工具：${esc(p.tool)}${p.minutes ? ` · ${esc(p.minutes)} 分鐘學會` : ''}</p>` : ''}
</article>`;
}

// 首頁
const lead = posts[0];
const second = posts.filter((p) => p.date === today && p !== lead);
const rest = posts.filter((p) => p !== lead && !second.includes(p));
const work = rest.filter((p) => p.category === 'work').slice(0, 6);
const life = rest.filter((p) => p.category === 'life').slice(0, 4);

const home = `${masthead()}
<main class="front">
  <section class="lead-row">
    ${lead ? `<article class="lead">${lead.image ? `
      <a class="thumb" href="${lead.url}"><img src="${B}/${esc(lead.image)}" alt="${esc(lead.image_alt || '')}" width="1200"></a>` : ''}
      <div class="meta">${tags(lead)}<time datetime="${lead.date}">${shortDate(lead.date)}</time></div>
      <h1><a href="${lead.url}">${phrases(tie(esc(lead.title)))}</a></h1>
      <p class="dek">${esc(lead.summary)}</p>
      ${lead.scene ? `<p class="scene"><span class="tag">情境</span>${esc(lead.scene)}</p>` : ''}
      <a class="more" href="${lead.url}">看完整做法與指令</a>
    </article>` : '<p>第一則文章準備中。</p>'}
    <aside class="side">
      <h2 class="label">本期還有</h2>
      ${second.map((p) => card(p, 'tight')).join('') || ''}
      ${issues.length ? `<h2 class="label">最新電子報</h2><ul class="issues">${issues.slice(0, 3).map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.subject)}</a><span>${shortDate(x.date)}</span></li>`).join('')}</ul>` : ''}
    </aside>
  </section>
  ${work.length ? `<section class="band" id="work"><h2 class="label">前幾期・工作</h2><div class="grid">${work.map((p) => card(p)).join('')}</div></section>` : ''}
  ${life.length ? `<section class="band" id="life"><h2 class="label">前幾期・生活</h2><div class="grid">${life.map((p) => card(p)).join('')}</div></section>` : ''}
  ${subscribeBox()}
</main>
${footer()}`;
fs.writeFileSync(path.join(dist, 'index.html'), layout({ title: `${cfg.name}｜${cfg.tagline}`, desc: cfg.description, body: home, canonical: '/' }));

// 文章頁
for (const p of posts) {
  const idx = posts.indexOf(p);
  const related = posts.filter((x) => x !== p).slice(0, 3);
  const body = `${mailhead(p)}
<main class="article">
  <article>
    ${pill(p)}
    <h1>${phrases(tie(esc(p.title)))}</h1>
    <p class="dek">${tie(esc(p.summary))}</p>
    ${p.video ? clip(p, p.image_credit) : p.image ? figure({ src: p.video_link ? p.mail_image || p.image : p.image, link: p.video_link, alt: p.image_alt, cap: p.image_credit, base: B, eager: true }) : ''}
    <dl class="facts">
      ${p.tool ? `<div><dt>工具</dt><dd>${esc(p.tool)}</dd></div>` : ''}
      ${p.minutes ? `<div><dt>學會時間</dt><dd>約 ${esc(p.minutes)} 分鐘</dd></div>` : ''}
      ${p.cost ? `<div><dt>費用</dt><dd>${esc(p.cost)}</dd></div>` : ''}
    </dl>
    ${p.scene ? `<p class="scene"><span class="tag">情境</span>${esc(p.scene)}</p>` : ''}
    <div class="prose${p.image ? ' pics' : ''}">${p.html}</div>
    <p class="source">資料來源：<a href="${esc(p.source_url)}" target="_blank" rel="noopener">${esc(p.source_name)}</a>${/^https:\/\//.test(p.source2_url || '') ? `、<a href="${esc(p.source2_url)}" target="_blank" rel="noopener">${esc(p.source2_name || '')}</a>` : ''}${/^https:\/\//.test(p.source3_url || '') ? `、<a href="${esc(p.source3_url)}" target="_blank" rel="noopener">${esc(p.source3_name || '')}</a>` : ''}</p>
  </article>
  ${sameIssue(p) || `<section class="issue"><h2>繼續讀</h2>${related.map(mailcard).join('')}</section>`}
  ${subscribeBox()}
</main>
${footer()}`;
  fs.writeFileSync(path.join(dist, 'posts', `${p.slug}.html`), layout({ title: `${p.title}｜${cfg.name}`, desc: p.summary, body, canonical: p.path, image: p.image }));
}

// 過往文章
const byDate = {};
for (const p of posts) (byDate[p.date] ||= []).push(p);
const archive = `${masthead(true)}
<main class="archive"><h1>過往文章</h1>
${Object.keys(byDate).sort().reverse().map((d) => `<section><h2>${twDate(d)}</h2><ul>${byDate[d].map((p) => `<li>${tags(p)} <a href="${p.url}">${esc(p.title)}</a></li>`).join('')}</ul></section>`).join('')}
${subscribeBox()}
</main>
${footer()}`;
fs.writeFileSync(path.join(dist, 'archive.html'), layout({ title: `過往文章｜${cfg.name}`, desc: cfg.description, body: archive, canonical: '/archive.html' }));

// 訂閱後的中文頁（Buttondown 設定 redirect 到這兩頁）
const notice = (h, paras) => `${masthead(true)}
<main class="archive notice"><h1>${h}</h1>
${paras.map((t) => `<p${t === 'BRAND' ? ' class="brandline"' : ''}>${t === 'BRAND' ? BRANDLINE : esc(t).replace(cfg.newsletterName, NL)}</p>`).join('\n')}
<p><a class="more" href="${B}/">回首頁看本期文章</a></p>
</main>
${footer()}`;
fs.writeFileSync(path.join(dist, 'subscribed.html'), layout({ title: `差一步就完成｜${cfg.name}`, desc: cfg.description, canonical: '/subscribed.html', body: notice('差一步就完成訂閱', [
  '我們剛寄了一封確認信到你的信箱，打開後按信裡的按鈕，訂閱就完成了。',
  `確認信目前是英文的，主旨是「Confirm your subscription」，寄件人是「${cfg.newsletterName}」。找不到的話，看一下垃圾郵件或「促銷內容」分頁。`,
]) }));
fs.writeFileSync(path.join(dist, 'welcome.html'), layout({ title: `訂閱完成｜${cfg.name}`, desc: cfg.description, canonical: '/welcome.html', body: notice('訂閱完成，歡迎加入', [
  `之後每週二中午，你會收到一封「${cfg.newsletterName}」，整理這週最值得試的 AI 新工具與新功能，3 分鐘讀完。`,
  'BRAND',
]) }));

// RSS
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(cfg.name)}</title><link>${cfg.baseUrl}</link><description>${esc(cfg.description)}</description><language>zh-TW</language>
${posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${cfg.baseUrl}${p.path}</link><guid>${cfg.baseUrl}${p.path}</guid><pubDate>${new Date(p.date + 'T07:00:00+08:00').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>`;
fs.writeFileSync(path.join(dist, 'feed.xml'), rss);

// 機器可讀的文章清單（給電子報腳本與每日回報用）
fs.writeFileSync(path.join(dist, 'posts.json'), JSON.stringify(posts.map(({ html, body, ...m }) => m), null, 1));

for (const f of ['styles.css', 'app.js', 'nl-preview-b590c700.html']) fs.copyFileSync(path.join(root, 'src', f), path.join(dist, f));
fs.cpSync(path.join(root, 'src', 'nl'), path.join(dist, 'nl'), { recursive: true }); // 電子報用的圖片
fs.cpSync(path.join(root, 'src', 'img'), path.join(dist, 'img'), { recursive: true }); // 文章與電子報的橫幅圖
fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
console.log(`建置完成：顯示 ${posts.length} 則（共 ${allPosts.length} 則，台北今天 ${twNow}），本期日期 ${today}`);
