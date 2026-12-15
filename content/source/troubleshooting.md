<!--
  "Troubleshooting" page. Edit freely: it is hub guidance, not the official guidelines.
  Every "## " heading becomes an entry in "On this page".
  Links: [text](config:warRoom) uses an address from site.config.ts, [text](section:2) opens a
  guidelines section, and [text](/contact/) links to a hub page.
-->

## 🔗 Muse: get a shareable link

Muse has no Share button for a chat. To get a public link for the Conversation Link field, ask Muse to pull the whole conversation into a shareable page, then publish that page.

> [!IMPORTANT]
> **Do this only after the conversation is finished.**
> The page is a snapshot: it won't update if you keep chatting. Make it once every next step is done and the user goal is met.

1. **Finish the conversation first** (all next steps done, user goal met).
2. **Ask Muse for the link.** Send one last message such as *"can you please turn this full chat into a shareable link without changing anything?"* Muse turns the full transcript into a clean, readable page.
3. **Approve the publish step.** Muse publishes the page from its **Share** menu. That needs your **one-tap approval** each time, and it creates a public link anyone with the link can open. Approve it.
4. **Check the page.** Open the link and confirm it shows the whole conversation, every turn from Turn 1 to the end.
5. **Paste the public link in the Conversation Link field.**

![Muse's reply about the publish step: it turns the full transcript into a clean, readable page that you publish from its Share menu. Publishing needs your one-tap approval each time and creates a public link anyone with the link can open. The page won't update if you keep chatting.](media/troubleshooting/muse-publish-step.png)

A finished Muse share page is a public link like this one: [muse.ai/s/lottery-ticket-conversation…](https://muse.ai/s/lottery-ticket-conversation-ie6xqxekxoxexlxjxc/zjpE-CnRFWWILYOTHsrWqDL5y3EAzcgyUhd1z4gMEwM)

> [!TIP]
> **Use the published page.**
> If Muse instead offers to make a **PDF with a temporary download link**, don't use that link for the Conversation Link field: it expires (around 48 hours). Only the published page link stays live.

> [!NOTE]
> **The page link doesn't work for you?** (for example Muse doesn't offer the publish step, or the page is incomplete.) Use the PDF process instead: see [Sharing your chats as a PDF](#-sharing-your-chats-as-a-pdf).

> [!NOTE]
> This last request is only for getting the link. **Do not count it as a turn, and do not rate it** — your turn numbers refer to the real conversation only (see [the rating template](section:3)).

## 🔗 Agent Gemini and Dots: no share option

Neither app has a share option, so there is no link to paste: write **N/A** in the Conversation Link field.

**Agent Gemini:** write **N/A** in the Conversation Link field, then get the PDF with the steps in [Sharing your chats as a PDF](#-sharing-your-chats-as-a-pdf). Your screen recording must still show the agent selection (opening the sidebar and selecting **Gemini (New)** — there is no model picker) and the whole conversation.

**Dots:** write **N/A** in the Conversation Link field too, and follow the same PDF steps. Your screen recording must still show the agent selection and the whole conversation.

Never paste a private or browser address-bar link.

## 📄 Sharing your chats as a PDF

Agent Gemini and Dots can't share a chat, and Muse's page link doesn't always work. Instead, ask the agent for the full conversation as a PDF **at the end of the task**.

1. **Finish the whole conversation first.** Once you ask for the transcript, don't send any more task messages.
2. **Send this prompt to the agent:**

> Create a downloadable PDF from this entire conversation. Include every message from me and every reply from you in full, in the original language and order. Preserve the wording, lists, tables and code. Include only the transcript in the PDF. Do not include this turn if possible.

3. **Download the PDF right away.** If the agent gives you a temporary download link, it can expire within **48 hours** and works for anyone who has it. If it offers a published page instead, keep in mind it is a snapshot and **won't update** if you keep chatting.
4. **Check the PDF before uploading.** Every one of your messages and every reply must be there **in full**, in order, with nothing cut off and the last reply included. If something is missing, ask the agent to create it again.
5. **Upload the PDF** as the trajectory for that agent, as described in the [guidelines](config:guidelines).

## 🤖 Can't see or open Agent Gemini?

Some phones can't see Agent Gemini in the Gemini app yet, or are blocked when opening it. We need responses from everyone, with or without access: check the app with your assigned demo account and upload a screenshot in the [2-minute survey](https://docs.google.com/forms/d/e/1FAIpQLSecOrCY-o1ZKbOv02A6KspLw0zs1FTt9kSRNgTqDMCNf50Sww/viewform). If you test on both iOS and Android, submit one response per device.

## 🔄 Resetting an agent

**Reset the agent before every run**, so nothing from an earlier task or run (messages or memory) carries over into the new one. Reset it from the **browser on a PC** — not the phone app — then start the task fresh on your phone.

### Agent Gemini

1. Open Gemini in your browser (PC).
2. Open Agent Gemini.
3. Open the debug options (the gear, top-right corner).
4. Select **"Delete Everything (RCS, Monothread, Heartbeat)"**.

![Agent Gemini: open the debug options top-right, then "Delete Everything (RCS, Monothread, Heartbeat)"](media/reset/agent-gemini.png)

### Muse

1. Open Muse in your browser (PC).
2. Go to **Settings**.
3. Open **Data controls**.
4. Select **"Reset Muse"**.
5. Type the agent name exactly as it appears in your chat (usually **"Muse"**) to confirm.

![Muse: Settings, then Data controls, then Reset Muse, then type the agent name to confirm](media/reset/muse.png)

### Dots

1. Open GPT (the ChatGPT app) in your browser (PC).
2. Open Dots.
3. Click the **three dots** in the top-right corner.
4. Select **"Advanced"**.
5. Click **"Delete"**.

![Dots: the three-dots menu, then Advanced, then Delete](media/reset/dots.png)

## 🙋 Still stuck?

Can't get Muse's link at all? Send your **Conversation ID** to a QM in the [war room](config:warRoom) or the [community](config:community) and wait for their answer. Don't paste a private or address-bar link. For anything else, see [Easy fixes](section:13) or [Help & contacts](/contact/).
