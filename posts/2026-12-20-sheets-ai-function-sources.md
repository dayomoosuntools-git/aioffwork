---
title: 300 筆客戶回饋一次分類：Google 試算表 AI 函式
date: 2026-12-20
order: 4
category: work
taiwan: yes
tool: Google 試算表的 Gemini（AI 函式與 Fill with Gemini）
minutes: 3
cost: 需 Google AI Pro、Ultra，或公司 Workspace 的 Business／Enterprise Standard 以上方案
summary: 在儲存格輸入 =AI("指令", 範圍)，Gemini 就幫你逐列分類、摘要、判斷正負評。10 月更新後，上網查來的答案每一格都能點開看來源。
scene: 年底要交客戶滿意度報告，問卷匯出 300 多則文字回饋，主管要你分好類、標出負評，明天就要。
source_name: Google 文件編輯器說明中心：在 Google 試算表中使用 AI 函式
source_url: https://support.google.com/docs/answer/15877199
draft: true
checked: 2026-12-15
---

## 這是什麼

Google 試算表的 **AI 函式**（也可以寫成 GEMINI 函式）能依你的指令處理指定的儲存格：產生文字、摘要、分類、判斷情緒，也能用 Google 搜尋查最新資訊。Google 的語言支援表列出中文可以用試算表 AI 函式。

10 月底的更新讓 **Fill with Gemini**（用 Gemini 填入）在用到網路資料時，每一格都附上來源，一次請求最多處理 3,000 格。

## 3 步驟做法

1. 把回饋放在 B 欄，在 C2 貼上下面第一個公式，D2 貼第二個。也可以從選單 **Insert（插入）> Function（函式）> AI** 叫出來。
2. 往下拉複製公式，選取這些儲存格，按 **Generate and insert（產生並插入）**。一次選取只會先產生前 350 格，跑完再選下一批。
3. 有上網查資料的格子，滑鼠移上去點 **Sources（來源）**，核對答案是哪裡來的。

```prompt
=AI("把這則客戶回饋歸類為：價格、品質、出貨、客服、其他。只回答類別名稱，不要解釋。", B2)
=AI("判斷這則回饋的情緒是正面、負面或中立，只回答一個詞。", B2)
```

## 小提醒

- AI 函式看不到整份試算表或雲端硬碟的其他檔案，要用的資料一定要放進範圍參數。
- 不能復原（Undo），結果不滿意就按 **Refresh and insert** 重新產生。
- 改了來源儲存格不會自動重算，要自己決定何時重新產生。
- 不能把 AI 函式包在 IF 這類函式裡面，輸出也只有文字。
- 用量有短期和長期上限，碰到長期上限要等 24 小時。
