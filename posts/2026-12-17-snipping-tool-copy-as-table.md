---
title: 截圖裡的表格直接貼進 Excel，不用再手打
date: 2026-12-17
order: 2
topic: 截圖秒變表格
newsletter: no
category: work
taiwan: yes
tool: Windows 剪取工具（Windows 內建）
minutes: 3
cost: 免費，Windows 內建；文字辨識在你自己的電腦上完成
summary: Windows 剪取工具的 Text actions 可以辨識截圖裡的文字，還能用 Copy as table 把表格照欄位複製。貼進 Excel 就是一格一格的資料。
scene: 廠商的報價單只給掃描 PDF，主管要你把 30 個品項的價格整理進 Excel 比價，你正準備一個一個打。
source_name: Microsoft 支援：使用剪取工具擷取螢幕擷取畫面
source_url: https://support.microsoft.com/en-us/windows/apps/use-snipping-tool-to-capture-screenshots
source2_name: Windows Insider 部落格：剪取工具 Copy as table
source2_url: https://blogs.windows.com/windows-insider/2024/10/18/announcing-windows-11-insider-preview-build-22635-4371-beta-channel/
checked: 2026-12-15
---

## 這是什麼

很多人只拿剪取工具來截圖，其實它會「讀字」。截完圖按 **Text actions（文字動作）**，它會用文字辨識找出圖裡的字，你可以只選一段複製、一次全部複製，或用 **Copy as table（複製為表格）** 把有行有列的資料照表格格式複製，直接貼進 Word 或 Excel。

官方說明寫明，文字辨識全部在你的電腦上完成，截圖不會傳到網路上。

## 3 步驟做法

1. 打開報價單，按 **Win + Shift + S**，框選整個表格範圍。截好的圖會在剪取工具裡打開。
2. 點 **Text actions**，再選 **Copy as table**。只需要文字、不需要表格的話，就選 **Copy all text（複製所有文字）**。
3. 打開 Excel，點一個空白儲存格，按 **Ctrl + V** 貼上。

貼上後如果有欄位錯位或怪字，可以把表格貼給你常用的 AI 聊天工具，用下面這段指令請它幫忙整理。

```prompt
下面是我從截圖辨識出來的報價表格，可能有辨識錯誤：
（貼上表格）
請幫我：
1. 整理成欄位整齊的表格，第一列是欄位名稱
2. 數字統一改成半形，金額只保留數字和千分位逗號
3. 把看起來可能辨識錯的格子列出來（例如 0 和 O、1 和 l），讓我對照原圖
4. 不要自己補上原本沒有的數字
```

## 小提醒

- 依 Windows Insider 官方部落格，Copy as table 需要 Windows 11 剪取工具 11.2409.23.0 以上，截圖裡只放一個表格效果最好。
- 官方沒列出支援哪些語言，中文表格第一次用，先拿小範圍試試看。
- 截圖要分享給別人前，可以在 Text actions 裡按 **Quick redact（快速遮蔽）**，把 email 和電話號碼遮起來。
- 金額這種資料，貼完一定要跟原檔逐列對一次。
