---
title: 跟 Claude 說一句，手機桌面多一個專屬小工具
date: 2026-12-22
order: 1
topic: Claude 做手機小工具
category: life
taiwan: yes
tool: Claude App 主畫面小工具（iPhone、iPad、Android，測試版）
minutes: 3
cost: Pro、Max、Ultra 方案的測試版功能，建立和使用都會算進方案用量
summary: 在 Claude App 裡用一句話描述你要的小工具，它就幫你做好，可以直接放到手機主畫面。喝水打卡、倒數日、每日待辦都能自己做。
scene: 新年想養成每天喝 8 杯水的習慣，市面上的 App 不是廣告太多就是功能太複雜，你只想要桌面上一個按了就加一杯的小方塊。
source_name: Claude 官方更新紀錄：Ask Claude for a Home Screen widget
source_url: https://claude.com/changelog/home-screen-widgets-from-claude
source2_name: Claude 說明中心：iPhone 主畫面小工具
source2_url: https://support.claude.com/en/articles/18999074-make-your-own-home-screen-widgets-with-claude-for-ios
checked: 2026-12-15
---

## 這是什麼

Claude App 12 月推出新功能：在對話裡請它做一個「主畫面小工具（widget）」，做好就能放到手機桌面。小工具也能連接一個你授權的服務或網站，App 關著也會更新。

需要 iOS／iPadOS 26.4 以上，或 Android 12 以上，並把 Claude App 更新到最新版。

## 3 步驟做法

1. 更新 Claude App，開一個新對話（無痕對話不能做小工具），貼上下面的指令。也可以從 **Settings > Widgets** 挑現成範本來改。
2. 如果卡片上出現 **Allow（允許）**，確認它要用的權限後再按。
3. 放到桌面：iPhone 長按主畫面點 **Edit（編輯）> Add Widget（加入小工具）**，找到 Claude，滑到 Widgets 選大小，再點 **Choose** 選你的小工具。Android 可以直接在對話卡片按 **Add to home screen**。

```prompt
幫我做一個手機主畫面小工具：「今天喝水了沒」
1. 中間顯示今天喝了幾杯，目標 8 杯，用進度條表示
2. 一個「+1 杯」按鈕，按一下加一杯
3. 每天午夜自動歸零
4. 達標時顯示「今天很棒，繼續保持」
介面用繁體中文，配色清爽，字要大，小尺寸也看得清楚
```

## 小提醒

- 小工具裡輸入的資料只存在那支手機，不會同步；登出、刪 App 或換手機就會不見。
- Android 官方說明寫明計時和提醒不會響鈴或跳通知，別拿它當鬧鐘。
- 每個小工具每台裝置一天最多問 Claude 30 次，通常 15 到 60 分鐘更新一次。
- 要改樣式，回到原本的對話直接說要改哪裡就好。
