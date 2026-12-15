---
title: 週報格式只教一次：Gemini「技能」打斜線就套用
date: 2026-12-20
order: 3
category: work
taiwan: yes
tool: Gemini 技能 Skills（Gemini 網頁版與 App）
minutes: 3
cost: 官方說明開放所有 Google AI 方案層級，需年滿 18 歲；公司 Workspace 帳號依管理員設定
summary: 把每週都要重貼的週報格式要求存成一個 Gemini 技能，之後打「/」選它，貼上流水帳就好。原本的 Gems 也會慢慢轉成技能。
scene: 每週五下午都要寫週報，每次都要重新跟 AI 說一遍格式、語氣和段落，打字比寫內容還累。
source_name: Google Gemini 說明中心：在 Gemini 應用程式建立及使用技能
source_url: https://support.google.com/gemini?p=b_ws_skills
checked: 2026-12-15
---

## 這是什麼

Gemini 新增「技能（Skills）」：把常用指令存起來，下次在對話框打 **/**（斜線）選它就能套用，還能附參考檔，例如上一份寫得好的週報。

Google 官方說明，技能會取代原本的 Gems。個人帳號的 Gems 會自動轉成技能，放在 **Customize** 裡變成「未啟用的草稿」，要自己檢查後再啟用。

## 3 步驟做法

1. 打開 gemini.google.com，點側邊欄的 **Customize（自訂）**，看不到就先點 **More**。上方切到 **Skills**，按 **Create**，選 **Create manually（手動建立）**。
2. 名稱填「週報整理」，說明寫一句用途，指令欄貼上下面那段。想附範本就按 **Add** 上傳檔案，再按 **Upload**，最後按 **Create**。
3. 週五寫週報時，在對話框打 **/**，選「週報整理」，把這週的流水帳整段貼上送出。

```prompt
你是我的週報整理助理。我會貼上這一週的零散紀錄，請整理成給主管看的週報：
1. 本週完成：3 到 5 點，每點一句，盡量寫出數字或成果
2. 進行中：寫出目前進度百分比和預計完成日
3. 卡關與需要支援：沒有就寫「無」
4. 下週計畫：3 點以內
語氣專業但口語，全文 300 字內，使用繁體中文。
資料裡沒寫到的數字不要自己補，改用【待確認】標出來。
```

## 小提醒

- 技能附的檔案不能單獨替換，要改檔案得整個技能重新上傳。
- 支援的參考檔包含 .pdf、.docx、.xlsx、.pptx、圖片等，舊版 .doc、.xls 不行。
- 週報送出前還是自己看一遍，特別是【待確認】的地方。
