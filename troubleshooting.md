<!--
  "Troubleshooting" page. Edit freely: it is hub guidance, not the official guidelines.
  Every "## " heading becomes an entry in "On this page".
  Links: [text](config:warRoom) uses an address from site.config.ts, [text](section:2) opens a
  guidelines section, and [text](/contact/) links to a hub page.
-->

## 🤖 Gemini 4 Hydrogen is not available

If **Gemini 4 Hydrogen** is not available, use **Gemini 4 Carbon** at the **same effort level**. Select it before Turn 1, keep it for the whole chat, and make sure the model name is visible in your screen recording.

## 🔗 Muse: get a shareable link

Muse has no Share button for a chat. To get a public link for Col L, ask Muse to pull the whole conversation into a shareable page, then publish that page.

> [!IMPORTANT]
> **Do this only after the conversation is finished.**
> The page is a snapshot: it won't update if you keep chatting. Make it once every next_step is done and the user_goal is met.

1. **Finish the conversation first** (all next_steps done, user_goal met).
2. **Ask Muse for the link.** Send one last message such as *"How would you pull together the full chat into a link that I could share?"* Muse turns the full transcript into a clean, readable page.
3. **Approve the publish step.** Muse publishes the page from its **Share** menu. That needs your **one-tap approval** each time, and it creates a public link anyone with the link can open. Approve it.
4. **Check the page.** Open the link and confirm it shows the whole conversation, every turn from Turn 1 to the end.
5. **Paste the public link in Col L** (Conversation link).

![Example: ask the agent to pull the whole chat into one shareable link, then approve the publish step to get a public page](media/troubleshooting/muse-share-example.png)

A finished Muse share page is a public link like this one: [muse.ai/s/lottery-ticket-conversation…](https://muse.ai/s/lottery-ticket-conversation-ie6xqxekxoxexlxjxc/zjpE-CnRFWWILYOTHsrWqDL5y3EAzcgyUhd1z4gMEwM)

> [!TIP]
> **Use the published page for Col L.**
> If Muse instead offers to make a **PDF with a temporary download link**, don't paste that link in Col L: it expires (around 48 hours). Only the published page link stays live.

> [!NOTE]
> **The page link doesn't work for you?** (for example Muse doesn't offer the publish step, or the page is incomplete.) Use the PDF process instead: see [Sharing your Muse and Dots chats](#-sharing-your-muse-and-dots-chats).

> [!NOTE]
> This last request is only for getting the link. **Do not count it as a turn, and do not rate it** — your turn numbers refer to the real conversation only (see [the rating template](section:3)).

## 🔗 Agent Gemini and Dots: the link

**Agent Gemini:** use the app's own share option and paste the **public** shareable link in Col L — never the browser address bar or a private link. Your screen recording (Col M) must still show the agent selection (the model **Gemini 4 Hydrogen**, or **Gemini 4 Carbon** if Hydrogen is not available).

**Dots:** the app has **no share option**. Follow the PDF process in [Sharing your Muse and Dots chats](#-sharing-your-muse-and-dots-chats). Your screen recording must still show the agent selection and the whole conversation.

## 📄 Sharing your Muse and Dots chats

Muse and Dots don't let you share or export a chat publicly. Instead, ask the agent for the full conversation as a PDF **at the end of the task**.

1. **Finish the whole conversation first.** Once you ask for the transcript, don't send any more task messages.
2. **Send this prompt to the agent:**

> Create a downloadable PDF from this entire conversation. Include every message from me and every reply from you in full, in the original language and order. Preserve the wording, lists, tables and code. Include only the transcript in the PDF. Do not include this turn if possible.

3. **Download the PDF right away.** If the agent gives you a temporary download link, it can expire within **48 hours** and works for anyone who has it. If it offers a published page instead, keep in mind it is a snapshot and **won't update** if you keep chatting.
4. **Check the PDF before uploading.** Every one of your messages and every reply must be there **in full**, in order, with nothing cut off and the last reply included. If something is missing, ask the agent to create it again.
5. **Upload the PDF** as the trajectory for that agent, as described in the [guidelines](config:guidelines).

## 🙋 Still stuck?

Can't generate a shareable link at all? Send your **task_id** to a QM in the [war room](config:warRoom) or the [community](config:community) and wait for their answer. Don't paste a private or address-bar link. For anything else, see [Easy fixes](section:13) or [Help & contacts](/contact/).
