document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.copy');
  if (!btn) return;
  const text = document.getElementById(btn.dataset.target)?.innerText || '';
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  const old = btn.textContent; btn.textContent = '已複製'; setTimeout(() => (btn.textContent = old), 1600);
});

// 會動的橫幅：點一下暫停或繼續；系統設定「減少動態效果」的人預設不播
document.querySelectorAll('video.clip').forEach((v) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.autoplay = false; v.pause(); }
  if (!v.closest('a')) v.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
});
