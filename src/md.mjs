// 極簡 Markdown 轉 HTML（無外部套件）：標題、段落、清單、引言、程式碼區塊、粗體、連結
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  let out = esc(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener" target="_blank">$1</a>');
  return out;
}

export function mdToHtml(md) {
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
    if (/^### /.test(line)) { html.push(`<h3>${inline(line.slice(4))}</h3>`); i++; continue; }
    if (/^## /.test(line)) { html.push(`<h2>${inline(line.slice(3))}</h2>`); i++; continue; }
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
    while (i < lines.length && lines[i].trim() !== '' && !/^(```|#{2,3} |> |- |\d+\. )/.test(lines[i])) buf.push(inline(lines[i++]));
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
