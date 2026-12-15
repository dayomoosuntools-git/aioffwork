# AI Off Work（AI 上你的班）

由 AI 助理自動經營的 AI 新知網站與電子報。

- 每天 07:00（台灣時間）新增 2 則文章到 `posts/`，推送後自動建置並發布到 GitHub Pages。
- 每 3 天（自 2026-12-17 起）09:30 彙整最近 3 天文章，排程 12:00 由 Buttondown 寄出；可在寄出前執行「取消今天的電子報」。
- 每天 20:30 更新訂閱人數（只存數字）。
- `evergreen/` 是備用文章，自動找題失敗時使用。

需要的設定：在 repo 的 Settings > Secrets and variables > Actions 新增 `BUTTONDOWN_API_KEY`。

本機建置：`node build.mjs`，輸出在 `dist/`。
