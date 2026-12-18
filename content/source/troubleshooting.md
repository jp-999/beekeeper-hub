<!--
  "Troubleshooting" page. Edit freely: it is hub guidance, not the official guidelines.
  Every "## " heading is an issue: it gets its own page and its own line in the Troubleshooting menu.
  ("Still stuck?" is the exception: it is shown at the end of every issue's page.)
  A "### " heading becomes a shortcut at the top of that issue's page. To link to one from any page:
  [text](/troubleshooting/#-conversation-link-and-pdf/muse-get-a-shareable-link).
  A "### Common questions" heading is shown big and in colour; under it write each one as two
  lines, "**Question:** ..." then "**Answer:** ...", as plain text (keep the boxes for notes).
  They are numbered 1, 2, 3 on the page. [text](/role/#step-3) opens a guide at a step.
  A ```flow block draws the flow chart, one box per line: "start:", then each "agent Name" with
  its own indented "ask:", "yes:" and "no:" (a "stop:" indented under one of them is a warning
  on that track; an agent with only a "no:" has no question: that box is shown on its own, with no Yes or No label, as for Agent Gemini and Dots), then the shared "step:" with
  its "prompt:" (shown with a Copy button), "ask:", "yes:" and "no:". Text after " | " is the
  small second line; "no: ... | back" loops back to the step. An agent can open with its own
  "do:" box and "prompt:" (with a Copy button); its "no: ... | back" then loops back to that box
  and does not go on to the PDF step, as Muse does. "yes: ... | end" ends the column there,
  apart from the others. "agent Name | B #2" shows the letter B in the header and keeps colour 2
  (1 blue, 2 gold, 3 green: the hub's model colours). Keep every box to a few words.
  Links: [text](config:warRoom) uses an address from site.config.ts, [text](section:2) opens a
  guidelines section, and [text](/contact/) links to a hub page.
-->

## 🔗 Conversation Link and PDF

> [!WARNING]
> **Warning! Check that the conversation is really finished.**
> All next steps done and the user goal met. If the agent's last message asks you a follow-up question, even after the goal is met, you still need to answer it. More in [Play the user: the game ends on it](/role/#step-2).

At the end of the task, each agent needs two things: what goes in the **Conversation Link** field, and the **PDF** of the full conversation. Find your agent:

```flow
start: The conversation is finished | Which agent is it?
agent Agent Gemini | A
  no: The share link option is gone | Write **N/A** in the Conversation Link field and go on to the prompt
agent Dots | C #3
  no: Write **N/A** in the Conversation Link field | Dots never has a shareable link option
agent Muse | B #2
  do: Ask Muse for the page: send this prompt
  prompt: turn this full chat into a shareable page without changing anything
  ask: Did Muse give you the [published page](/troubleshooting/#-conversation-link-and-pdf/muse-get-a-shareable-link) link?
  yes: Paste it in the Conversation Link field | end
  no: Send the prompt again | back
    stop: Got a PDF link? | That is not the page: don't accept it
step: Create the PDF: send this prompt
prompt: Create a downloadable PDF from this entire conversation. Include every message from me and every reply from you in full, in the original language and order. Preserve the wording, lists, tables and code. Include only the transcript in the PDF. Do not include this turn if possible.
ask: Are the words exact, 1:1, between the PDF and the conversation? | Including any code or text the goal asked for
yes: Upload the PDF
no: Ask the agent to create it again | back
```

> [!IMPORTANT]
> **Always check that the words are exact, 1:1, between the PDF and the conversation.**
> Open the PDF next to the conversation before you upload it. If a word is different, or something is missing, ask the agent to create it again.

### Common questions

**Question:** The goal asks for code, or something similar that is text, and what the agent produces is not listed as an artifact in the task. What do I do?
**Answer:** Then the code must be inside the PDF transcript, in full and word for word.

**Question:** Does the prompt for the transcript have to be included in the same transcript?
**Answer:** No. Do not count the transcript request or its iterations as turns, and do not add them to the transcript.

**Question:** If I finish the main goal and achieve all the steps, but the model asks me if I want to do something more, can I ignore it?
**Answer:** No. You need to answer that quick hint: refuse naturally, and this turn needs to be in the transcript. Then you can end. The idea is that the last turn is now not the main goal but this response to the follow-up, as we always need to answer follow-ups.

### Muse: get a shareable link

Muse has no Share button for a chat. Ask Muse for a **published page** of the conversation: that page's link is the one for the Conversation Link field.

1. **Ask Muse for the page.** Send one last message: *"turn this full chat into a shareable page without changing anything"*. Muse turns the full transcript into a clean, readable page. If it doesn't, send it again until it does.
2. **Approve the publish step.** Muse publishes the page from its **Share** menu. That needs your **one-tap approval** each time, and it creates a public link anyone with the link can open. Approve it.
3. **Check the page.** Open the link and confirm it shows the whole conversation, every turn from Turn 1 to the end.
4. **Paste the public link in the Conversation Link field.**

![Muse's reply about the publish step: it turns the full transcript into a clean, readable page that you publish from its Share menu. Publishing needs your one-tap approval each time and creates a public link anyone with the link can open. The page won't update if you keep chatting.](media/troubleshooting/muse-publish-step.png)

A finished Muse share page is a public link like this one: [muse.ai/s/lottery-ticket-conversation…](https://muse.ai/s/lottery-ticket-conversation-ie6xqxekxoxexlxjxc/zjpE-CnRFWWILYOTHsrWqDL5y3EAzcgyUhd1z4gMEwM)

**How to tell the published page from the PDF offer.** Muse may answer with a PDF instead of a page. Don't follow that one.

| | The published page: use it | The PDF offer: don't accept it |
| --- | --- | --- |
| **What Muse says** | It publishes a page from its **Share** menu and asks for your **one-tap approval** | It offers to make a **PDF** with a **temporary download link** |
| **The link** | A public page link that stays live | A download link that expires in 2 days (48 hours) |
| **What you do** | Approve, check the page, paste its link in the Conversation Link field | Don't accept it: it is not the page. Send the prompt again until you get the page |

> [!NOTE]
> This last request is only for getting the link. **Do not count it as a turn, and do not rate it** — your turn numbers refer to the real conversation only (see [the rating template](section:3)).

## 🤖 Can't see or open Agent Gemini?

> [!NOTE]
> **We don't know yet why this happens.**
> It looks like the Gemini app can take time to update on some phones. Try the fixes below in order, and check after each one.

**First, look in the right place.** Agent Gemini has no model picker: open the sidebar and select **Gemini (New)**. See [Opening Agent Gemini](section:2#opening-agent-gemini-gemini-new), with a short clip.

### Things to try, in order

After each one, open the Gemini app, open the sidebar and look for **Gemini (New)**. Tick what you tried. Menu names vary a little by phone.

1. [ ] **Any phone** Close the Gemini app completely and open it again.
2. [ ] **Any phone** Check you are signed in with the task's demo account, not your own. If not, switch to it.
3. [ ] **Any phone** Update the Gemini app in the store. On Android, open its Play Store page and tap **Open** from there.
4. [ ] **Any phone** Sign out of the Gemini app and sign in again with the demo account.
5. [ ] **Any phone** Use the backup account if the main one does not show Gemini (New).
6. [ ] **Any phone** Reset the agent from a browser on a PC: see [Resetting an agent](/troubleshooting/#-resetting-an-agent).
7. [ ] **Android** Turn the app off and on again: Settings › Apps › Gemini › **Disable**, then **Enable**.
8. [ ] **Android** Clear the app's data, then sign in again: Settings › Apps › Gemini › Storage › **Clear storage**.
9. [ ] **Any phone** Delete the app and install it again.
10. [ ] **Any phone** Restart the phone.
11. [ ] **Any phone** Switch between Wi-Fi and mobile data, and turn off any VPN.
12. [ ] **Last resort** Skip the task.

### Still not there? Tell us

We need responses from everyone, with or without access: check the app with your assigned demo account and upload a screenshot in the [2-minute survey](https://docs.google.com/forms/d/e/1FAIpQLSecOrCY-o1ZKbOv02A6KspLw0zs1FTt9kSRNgTqDMCNf50Sww/viewform). If you test on both iOS and Android, submit one response per device.

When you ask a QM, send: your phone model, its Android or iOS version, the Gemini app version, which account you used (main or backup), a screenshot of the sidebar, and which fixes you tried.

## 🔄 Resetting an agent

**Reset the agent before every run**, so nothing from an earlier task or run (messages or memory) carries over into the new one. Reset it from the **browser on a PC** — not the phone app — then start the task fresh on your phone.

### Agent Gemini

1. Open Gemini in your browser (PC).
2. Open Agent Gemini.
3. Open the debug options (the gear, top-right corner).
4. Select **"Delete Everything (RCS, Monothread, Heartbeat)"**.

![Agent Gemini: open the debug options top-right, then "Delete Everything (RCS, Monothread, Heartbeat)"](media/reset/agent-gemini.jpg)

### Muse

1. Open Muse in your browser (PC).
2. Go to **Settings**.
3. Open **Data controls**.
4. Select **"Reset Muse"**.
5. Type the agent name exactly as it appears in your chat (usually **"Muse"**) to confirm.

![Muse: Settings, then Data controls, then Reset Muse, then type the agent name to confirm](media/reset/muse.jpg)

### Dots

1. Open GPT (the ChatGPT app) in your browser (PC).
2. Open Dots.
3. Click the **three dots** in the top-right corner.
4. Select **"Advanced"**.
5. Click **"Delete"**.

![Dots: the three-dots menu, then Advanced, then Delete](media/reset/dots.jpg)

## 🙋 Still stuck?

Ask a QM in the [war room](config:warRoom) or the [community](config:community) and wait for their answer. For anything else, see [Easy fixes](section:13) or [Help & contacts](/contact/).
