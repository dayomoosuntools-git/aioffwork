# AI Off Work（AI 上你的班）

由 AI 助理自動經營的 AI 新知網站與電子報。

- 文章事先寫好放在 `posts/`，日期設在電子報日；建置時只顯示台北時間今天以前的文章，所以每 3 天（12/17 起）自動上架一批，同日 12:00 寄電子報。不呼叫任何 AI API。
- 每天 08:05 重新建置一次（日期到了的文章才出現）。每 3 天（自 2026-12-17 起）09:30 彙整最近 3 天文章，排程 12:00 由 Buttondown 寄出；可在寄出前執行「取消今天的電子報」。
- 每天 20:30 更新訂閱人數（只存數字）。
- `evergreen/` 是備用文章，自動找題失敗時使用。

需要的設定：在 repo 的 Settings > Secrets and variables > Actions 新增 `BUTTONDOWN_API_KEY`。

本機建置：`node build.mjs`，輸出在 `dist/`。
