// AI Off Work 網站建置：把 posts/*.md 轉成報紙式靜態網站，輸出到 dist/
import fs from 'node:fs';
import path from 'node:path';
import { mdToHtml, parsePost } from './src/md.mjs';

const root = path.dirname(new URL(import.meta.url).pathname);
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
const dist = path.join(root, 'dist');
const B = cfg.basePath || '';
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'posts'), { recursive: true });

// 樣式檔加版本號，改版後手機不會讀到舊的樣式
const ASSET_V = (await import('node:crypto')).createHash('md5').update(fs.readFileSync(new URL('./src/styles.css', import.meta.url))).update(fs.readFileSync(new URL('./src/app.js', import.meta.url))).digest('hex').slice(0, 8);
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 手機排版：最後幾個字綁在一起，避免最後一行只剩一兩個字
const tailAt = (c) => { const min = Math.max(0, c.length - 16); let i = Math.max(0, c.length - 4); while (i > min && /[A-Za-z0-9/.:@ -]/.test(c[i - 1])) i--; while (c[i] === ' ') i++; return i; };
const tidy = (s = '') => { s = String(s).replace(/(\d) (?=[^\x00-\x7f])/g, '$1\u00a0'); const c = Array.from(s); if (c.length < 8) return esc(s); const i = tailAt(c); return esc(c.slice(0, i).join('')) + '<span class="nw">' + esc(c.slice(i).join('')) + '</span>'; };
// 選品句：只在詞組之間斷行
const BRANDLINE = '<span class="nb">大有牧森選品｜</span><span class="nb">有話聊，</span><span class="nb">把腦袋與生活的好康都給你</span>';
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
    return { ...meta, slug, body, html: mdToHtml(body), url: `${B}/posts/${slug}.html`, path: `/posts/${slug}.html` };
  }).filter((p) => p.draft !== 'true')
    .sort((a, b) => (b.date + (b.order || '0')).localeCompare(a.date + (a.order || '0')));
}

// 只顯示台北時間今天（含）以前的文章：每 3 天一批，到電子報日才上架
const twNow = process.env.BUILD_DATE || new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const allPosts = loadPosts();
const posts = allPosts.filter((p) => p.date <= twNow);
let stats = { subscribers: null, updated: null };
try { stats = JSON.parse(fs.readFileSync(path.join(root, 'data', 'stats.json'), 'utf8')); } catch {}
let issues = [];
try { issues = JSON.parse(fs.readFileSync(path.join(root, 'data', 'issues.json'), 'utf8')); } catch {}

const today = posts[0]?.date || new Date().toISOString().slice(0, 10);
const todayCount = posts.filter((p) => p.date === today).length;

function layout({ title, desc, body, canonical }) {
  return `<!doctype html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="canonical" href="${cfg.baseUrl}${canonical}">
<link rel="alternate" type="application/rss+xml" title="${esc(cfg.name)}" href="${B}/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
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
  <div class="topline"><span>${twDate(today)}</span><span>每 3 天更新 · 本期 ${todayCount} 則</span></div>
  <a class="brand" href="${B}/"><span class="name">${esc(cfg.name)}</span><span class="sub">${esc(cfg.tagline)}</span></a>
  <nav class="sections"><a href="${B}/#work">工作</a><a href="${B}/#life">生活</a><a href="${B}/archive.html">過往文章</a><a href="${B}/#subscribe" class="cta">免費訂閱</a></nav>
</header>`;
}

function subscribeBox() {
  return `<section class="subscribe" id="subscribe">
  <h2>每 3 天就跟上好用 AI 趨勢</h2>
  <p><span class="nb">不用每天上網追。</span><span class="nb">電子報整理最近 3 天</span><span class="nb">最值得試的 AI 工具與指令，</span><span class="nb">3 分鐘讀完。</span></p>
  <form action="https://buttondown.com/api/emails/embed-subscribe/${cfg.buttondownUser}" method="post" class="form">
    <label for="bd-email" class="sr">你的 Email</label>
    <input type="email" name="email" id="bd-email" placeholder="輸入你的 Email" required>
    <input type="hidden" value="1" name="embed">
    <button type="submit">訂閱</button>
  </form>
  <p class="brandline">${BRANDLINE}</p>
  <p class="fine"><span class="nb">隨時可一鍵退訂，</span><span class="nb">信箱只用來寄電子報。</span></p>
</section>`;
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
  return `<span class="kicker ${esc(p.category)}">${CAT[p.category] || ''}</span>${p.taiwan === 'yes' ? '<span class="tw">台灣可用</span>' : ''}`;
}

function card(p, cls = '') {
  return `<article class="card ${cls}">
  <div class="meta">${tags(p)}<time datetime="${p.date}">${shortDate(p.date)}</time></div>
  <h3><a href="${p.url}">${tidy(p.title)}</a></h3>
  <p>${tidy(p.summary)}</p>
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
    ${lead ? `<article class="lead">
      <div class="meta">${tags(lead)}<time datetime="${lead.date}">${shortDate(lead.date)}</time></div>
      <h1><a href="${lead.url}">${tidy(lead.title)}</a></h1>
      <p class="dek">${tidy(lead.summary)}</p>
      ${lead.scene ? `<p class="scene"><span class="tag">情境</span>${tidy(lead.scene)}</p>` : ''}
      <a class="more" href="${lead.url}">看完整做法與指令</a>
    </article>` : '<p>第一則文章準備中。</p>'}
    <aside class="side">
      <h2 class="label">本期還有</h2>
      ${second.map((p) => card(p, 'tight')).join('') || '<p class="muted">本期只有一則。</p>'}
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
  const body = `${masthead(true)}
<main class="article">
  <article>
    <div class="meta">${tags(p)}<time datetime="${p.date}">${twDate(p.date)}</time></div>
    <h1>${tidy(p.title)}</h1>
    <p class="dek">${tidy(p.summary)}</p>
    <dl class="facts">
      ${p.tool ? `<div><dt>工具</dt><dd>${esc(p.tool)}</dd></div>` : ''}
      ${p.minutes ? `<div><dt>學會時間</dt><dd>約 ${esc(p.minutes)} 分鐘</dd></div>` : ''}
      ${p.cost ? `<div><dt>費用</dt><dd>${esc(p.cost)}</dd></div>` : ''}
    </dl>
    ${p.scene ? `<p class="scene"><span class="tag">情境</span>${esc(p.scene)}</p>` : ''}
    <div class="prose">${p.html}</div>
    <p class="source">資料來源：<a href="${esc(p.source_url)}" target="_blank" rel="noopener">${esc(p.source_name)}</a>（${esc(p.checked || p.date)} 查證）</p>
  </article>
  ${subscribeBox()}
  <section class="band"><h2 class="label">繼續讀</h2><div class="grid">${related.map((x) => card(x)).join('')}</div></section>
</main>
${footer()}`;
  fs.writeFileSync(path.join(dist, 'posts', `${p.slug}.html`), layout({ title: `${p.title}｜${cfg.name}`, desc: p.summary, body, canonical: p.path }));
}

// 過往文章
const byDate = {};
for (const p of posts) (byDate[p.date] ||= []).push(p);
const archive = `${masthead(true)}
<main class="archive"><h1>過往文章</h1>
${Object.keys(byDate).sort().reverse().map((d) => `<section><h2>${twDate(d)}</h2><ul>${byDate[d].map((p) => `<li>${tags(p)} <a href="${p.url}">${tidy(p.title)}</a></li>`).join('')}</ul></section>`).join('')}
${subscribeBox()}
</main>
${footer()}`;
fs.writeFileSync(path.join(dist, 'archive.html'), layout({ title: `過往文章｜${cfg.name}`, desc: cfg.description, body: archive, canonical: '/archive.html' }));

// 訂閱後的中文頁（Buttondown 設定 redirect 到這兩頁）
const notice = (h, paras) => `${masthead(true)}
<main class="archive notice"><h1>${h}</h1>
${paras.map((t) => `<p>${t === 'BRAND' ? BRANDLINE : tidy(t)}</p>`).join('\n')}
<p><a class="more" href="${B}/">回首頁看本期文章</a></p>
</main>
${footer()}`;
fs.writeFileSync(path.join(dist, 'subscribed.html'), layout({ title: `差一步就完成｜${cfg.name}`, desc: cfg.description, canonical: '/subscribed.html', body: notice('差一步就完成訂閱', [
  '我們剛寄了一封確認信到你的信箱，打開後按信裡的按鈕，訂閱就完成了。',
  '確認信目前是英文的，主旨是「Confirm your subscription」，寄件人是「大有牧森工具應用」。找不到的話，看一下垃圾郵件或「促銷內容」分頁。',
]) }));
fs.writeFileSync(path.join(dist, 'welcome.html'), layout({ title: `訂閱完成｜${cfg.name}`, desc: cfg.description, canonical: '/welcome.html', body: notice('訂閱完成，歡迎加入', [
  '之後每 3 天，你會在中午收到一封電子報，整理最近最值得試的 AI 工具與指令，3 分鐘讀完。',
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

for (const f of ['styles.css', 'app.js', 'nl-preview.html', 'mobile-check.html']) fs.copyFileSync(path.join(root, 'src', f), path.join(dist, f));
fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
console.log(`建置完成：顯示 ${posts.length} 則（共 ${allPosts.length} 則，台北今天 ${twNow}），本期日期 ${today}`);
