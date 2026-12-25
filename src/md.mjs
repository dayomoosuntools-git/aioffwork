import fs from 'node:fs';
import path from 'node:path';
// 極簡 Markdown 轉 HTML（無外部套件）：標題、段落、清單、引言、程式碼區塊、粗體、連結
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  let out = tie(esc(s));
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener" target="_blank">$1</a>');
  return out;
}

// 中文排版（W3C clreq）：數字和量詞不拆開；標題以逗號、冒號為界，放得下就整段留在同一行
export const tie = (t) => t.replace(/(\d) (?=[片處秒頁分期則月日點字題次頁張倍])/g, '$1\u00a0').replace(/(Alt|Option) \+ /g, '$1\u00a0+\u00a0');
export const phrases = (html) => { const a = html.split(/(?<=[，：])/); return a.length < 2 ? html : a.map((x) => `<span style="display:inline-block;">${x}</span>`).join(''); };
const attr = (s) => esc(s).replace(/"/g, '&quot;');
// 讀 JPG 長寬，先留好位置，圖片載入時版面不跳
function jpgSize(src) {
  const b = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), src));
  for (let i = 2; i < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); }
  return [1200, 675];
}
export function figure({ src, alt = '', cap = '', base = '', eager = false, link = '' }) {
  const size = jpgSize(src);
  const img = `<img src="${base}/${attr(src)}" alt="${attr(alt)}" width="${size[0]}" height="${size[1]}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  return `<figure class="shot">${/^https:\/\//.test(link) ? `<a href="${attr(link)}" target="_blank" rel="noopener">${img}</a>` : img}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}

export function mdToHtml(md, base = '') {
  const lines = md.replace(/\r/g, '').split('\n');
  const html = [];
  let i = 0;
  let promptCount = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const lang = line.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      const body = esc(buf.join('\n'));
      if (lang === 'prompt') {
        promptCount++;
        html.push(`<figure class="prompt"><figcaption><span>可直接複製的指令</span><button class="copy" type="button" data-target="p${promptCount}">複製指令</button></figcaption><pre id="p${promptCount}">${body}</pre></figure>`);
      } else {
        html.push(`<pre><code>${body}</code></pre>`);
      }
      continue;
    }
    // 圖片：![替代文字](img/日期/檔名.jpg "圖說")；影片：@[youtube](影片代號 "圖說")
    const pic = line.match(/^!\[([^\]]*)\]\((img\/[\w./-]+)(?: "([^"]*)")?\)$/);
    if (pic) { html.push(figure({ src: pic[2], alt: pic[1], cap: pic[3], base })); i++; continue; }
    const yt = line.match(/^@\[youtube\]\(([\w-]{11})(?: "([^"]*)")?\)$/);
    if (yt) { html.push(`<figure class="shot video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${attr(yt[2] || '影片')}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>${yt[2] ? `<figcaption>${esc(yt[2])}</figcaption>` : ''}</figure>`); i++; continue; }
    // 還沒補的圖：正式建置會停下來，只有預覽（ALLOW_GAP=1）看得到虛線框
    if (/^::待補 /.test(line)) {
      if (!process.env.ALLOW_GAP) throw new Error('文章還有空位沒補：' + line);
      html.push(`<div class="gap">這裡等你的截圖<br>${esc(line.slice(5))}</div>`); i++; continue;
    }
    if (/^### /.test(line)) { html.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (/^## /.test(line)) { html.push(`<h2>${phrases(inline(line.slice(3)))}</h2>`); i++; continue; }
    if (/^> /.test(line)) {
      const buf = [];
      while (i < lines.length && /^> /.test(lines[i])) buf.push(inline(lines[i++].slice(2)));
      html.push(`<blockquote>${buf.join('<br>')}</blockquote>`);
      continue;
    }
    if (/^- /.test(line)) {
      const buf = [];
      while (i < lines.length && /^- /.test(lines[i])) buf.push(`<li>${inline(lines[i++].slice(2))}</li>`);
      html.push(`<ul>${buf.join('')}</ul>`);
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const buf = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) buf.push(`<li>${inline(lines[i++].replace(/^\d+\. /, ''))}</li>`);
      html.push(`<ol>${buf.join('')}</ol>`);
      continue;
    }
    if (line.trim() === '') { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() !== '' && !/^(```|#{2,3} |> |- |!\[|@\[|\d+\. )/.test(lines[i])) buf.push(inline(lines[i++]));
    html.push(`<p>${buf.join('<br>')}</p>`);
  }
  return html.join('\n');
}

export function parsePost(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('缺少文章開頭資訊（front matter）');
  const meta = {};
  for (const l of m[1].split('\n')) {
    const k = l.indexOf(':');
    if (k > 0) meta[l.slice(0, k).trim()] = l.slice(k + 1).trim();
  }
  return { meta, body: m[2].trim() };
}
