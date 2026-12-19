---
title: 一小時的會議錄影丟給 ChatGPT，它真的看得懂了
date: 2026-12-17
order: 0
featured: yes
headline: ChatGPT 終於看得懂影片了，這期還教你截圖秒變表格、一句話做海報
hook: ChatGPT 能看懂一小時的影片了，還有人拿它讀唇語
topic: ChatGPT 看懂影片
category: work
taiwan: yes
tool: ChatGPT GPT-6.3 Astra 影片理解（Plus 以上方案）
minutes: 5
cost: ChatGPT Plus、Pro、Business、Enterprise 可用，免費版不能用
summary: OpenAI 新模型 GPT-6.3 Astra 能直接看影片、聽聲音，長影片會自己挑重要的幾秒放慢重看，連靜止畫面看不出的細微動作都抓得到。網路瘋傳它會讀唇語，實測結果在下面。
scene: 主管丟來一支 50 分鐘的產品發表會錄影，要你整理重點、標出每段的時間點，下午開會要用。
source_name: OpenAI：Introducing GPT-6.3 Astra
source_url: https://openai.com/index/introducing-gpt-6-3-astra/
source2_name: OpenAI 說明中心：用 Video Understanding 分析上傳的影片
source2_url: https://help.openai.com/en/articles/20001708-analyze-uploaded-videos-with-video-understanding
checked: 2026-12-19
---

## 這是什麼

以前丟影片給 AI，大多是先轉成逐字稿再讀字，畫面裡發生什麼它其實沒看到。OpenAI 新推出的 **GPT-6.3 Astra** 會直接看畫面、直接聽聲音。

官方說明裡有三個厲害的地方：

- **看得細**：一小時的長影片，它會自己挑出其中幾秒，用更高的畫格數重看一次，把漏掉的細節補回來，連靜止畫面看不出來的細微動作都抓得到。
- **聽得懂語氣**：聲音直接當成資料處理，不只轉成文字，講話的人語氣變了、背景有什麼聲音，它都聽得出來。
- **畫面和聲音一起對**：官方示範用球拍擊球的聲音加上球的移動，重建出一整段網球對打的路線。

## 3 步驟做法

1. 打開 ChatGPT，模型選 **GPT-6.3 Astra**。
2. 附上影片檔，支援 **MP4** 和 **WebM**，最大 **512 MB**。
3. 貼上下面這段指令，問完再挑重要的段落回原影片對一次。

```prompt
這是一支產品發表會的錄影，請幫我：
1. 用 5 個重點整理這支影片在講什麼
2. 每個重點標出開始的時間點（分:秒）
3. 列出畫面上出現的數字、價格和日期，標出時間點
4. 講者語氣特別強調、或台下反應明顯的地方，另外列出來
5. 看不清楚或聽不清楚的地方直接說，不要自己猜
```

## 真的會讀唇語嗎？

網路上很多影片說 Astra 「連唇語都看得懂」，但 OpenAI 官方沒有這樣說。科技 Podcast ThursdAI 的主持人 Alex Volkov 做了實測：一支拿掉聲音的 52 秒影片，模型自己只讀對 184 個字裡的 15 個，大約 8%。給它工具和雲端運算，讓它自己串起 4 個開源的讀唇模型一起判斷，整套流程的準確率拉到 71.7%。

所以比較準確的說法是：**它自己還不太會讀唇語，但會自己找工具、組流程，把讀唇語這件事做出來**，這也是這次升級最讓人驚訝的地方。

## 小提醒

- 官方說明寫明，它可能漏掉很短的片段、很快的動作或很小的字，時間點和講者標記也可能不準，重要內容一定要回原影片確認。
- 「臨時聊天」不能用影片理解。
- 只上傳你有權分享的影片，有同事或客戶入鏡的內部會議，先確認公司規定。
- 讀唇語實測出自 TokenPost 的報導：[GPT-6.3 Astra 盲測讀唇語結果](https://www.tokenpost.com/news/technology/76517)，只有一支影片、一次測試，參考就好。
