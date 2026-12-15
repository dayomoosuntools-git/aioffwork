---
title: Excel 每月報表做一次就好：Copilot「錄製技能」幫你記住步驟
date: 2026-12-15
order: 1
category: work
taiwan: yes
tool: Excel 的 Copilot（Microsoft 365）
minutes: 5
cost: 個人需 Microsoft 365 Personal 或 Family 加購 AI 點數方案，或 Microsoft 365 Premium；公司需 Copilot 商用訂閱或符合 Copilot Chat 資格的商用方案
summary: 在 Excel 裡示範一次你的固定報表流程，Copilot 會把它存成「技能」。下個月只要輸入 @技能名稱，它就照做一遍。
scene: 每個月初你都要把業績表加總、標出未達標的人、再畫一張圖，每次都花半小時重複一樣的動作。
source_name: Microsoft 支援：在 Excel 的 Copilot 錄製技能
source_url: https://support.microsoft.com/excel/copilot/copilot-in-excel-record-a-skill
checked: 2026-12-15
---

## 這是什麼

微軟正在推出 Excel Copilot 的新功能「Record a skill（錄製技能）」：你在活頁簿裡實際操作一次，Copilot 在旁邊看，最後把這套做法存成一個技能，放在你 OneDrive 的 skills 資料夾。之後在其他類似的檔案也能叫它出來重做。

官方說明這個功能「正在推出中」，如果你還看不到，代表你的帳號還沒開放。

## 3 步驟錄下你的報表流程

1. 打開一份這個月的報表，點右下角的 Copilot 圖示。在輸入框的「新增」選單選 **Record a skill（錄製技能）**，等上方出現「Recording」錄製列。
2. 照平常的方式做一次：加總、設定格式、畫圖。做完按右下角的 **Stop**，或直接打「stop recording」。
3. 回答 Copilot 問你的問題（例如哪些欄位每個月會變）後按 **Next**，或按 **Start creating** 讓它自己補完剩下的問題。按 **Show details** 檢查技能內容，再按 **Save skill**。沒按這顆，技能不會被存下來。

下個月要用時，在 Copilot 輸入框打 **@** 加上技能名稱，再貼上下面這段指令。

```prompt
請用我存的「每月業績整理」技能處理這份新的活頁簿：
1. 資料範圍改成本月的工作表
2. 未達標的業務用紅色標出
3. 做完後告訴我總額，並列出你調整過哪些儲存格，讓我核對
```

## 錄得好的訣竅

- 官方規定一次只能錄一段。我們建議一個技能只示範一件事，比較好重複使用。
- 工作表和欄位標題取清楚的名字，Copilot 比較不會套錯。
- 錄製不會幫你復原改過的內容，先存一份備份再錄。
- 有些 Excel 動作抓不到，Copilot 問你時用文字補充說明。
