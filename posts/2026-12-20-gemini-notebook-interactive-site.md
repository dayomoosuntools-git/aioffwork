---
title: 一句話把年度資料變成互動網站：Gemini Notebook
date: 2026-12-20
order: 5
featured: yes
headline: 整年資料一句話變網站，週報、賀卡和追蹤表也交給 AI
hook: 整年的資料丟進去，Gemini 直接幫你做成一個網站
topic: 年度資料變互動網站
category: work
taiwan: yes
tool: Gemini Notebook（原 NotebookLM，網頁版）
minutes: 3
cost: 個人 Google 帳號（18 歲以上）與 Workspace 用戶都能用，官方公告未標示需另外付費
summary: 把年度報告、業績表、會議紀錄丟進 Gemini Notebook，打「make me a site」再描述你要的樣子，它就做出能點、能篩選的互動網站。做完可以開新分頁使用，也能分享給同事。
scene: 年底要跟主管報告一整年的專案成果，資料散在 PDF、試算表和會議紀錄裡，做簡報又要熬夜。
source_name: Google 官方部落格：Gemini Notebook 互動網站
source_url: https://blog.google/innovation-and-ai/products/gemini-notebook/interactive-sites
checked: 2026-12-15
---

## 這是什麼

NotebookLM 今年 7 月改名為 Gemini Notebook。11 月 16 日起，它可以把你上傳的資料變成「互動網站」：像是能點選切換的業績儀表板、專案進度追蹤表，或可以互動的時間軸。這個功能正在全球網頁版推出，手機 App 還沒有。

## 3 步驟做法

1. 到 notebooklm.google 建立新筆記本，上傳今年的專案報告、業績試算表和重要會議紀錄。先到右上角 **Settings > Output Language（輸出語言）**，選 **Chinese (Traditional)**，產出通常就會是繁體中文。
2. 在筆記本的對話框輸入下面的指令。開頭的「make me a site」是官方說明的叫法，後面接你要的內容。
3. 網站做好後，選 **Open in a new tab（在新分頁開啟）** 實際點點看，沒問題再分享給主管或同事。

```prompt
make me a site：用我上傳的資料，做一個「2026 年度專案成果」互動網站。
1. 首頁放 4 個重點數字：完成專案數、總營收、成長率、客戶滿意度
2. 一條可以點的時間軸，點每個月份會展開當月的重要成果
3. 一個可依部門篩選的專案進度表
4. 最後一區列出明年的 3 個目標
全部用繁體中文，配色簡潔，只用資料裡有的數字，找不到的地方寫「資料未提供」。
```

## 小提醒

- 網站上的數字一定要回頭對照原始資料，AI 偶爾會算錯或抓錯欄位。
- 官方沒說明分享後誰能看到，含公司機密的內容分享前先確認公司規定。
- 每個來源最多 50 萬字，或本機上傳最多 200MB。
- 不滿意就直接在對話裡說要改哪一區，比重做一次快。
