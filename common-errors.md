<!--
  "Common errors" page. Edit freely: it is hub guidance distilled from send-backs, not the
  official guidelines. Every "## " heading becomes an entry in "On this page".
  Links: [text](section:6) opens a guidelines section, [text](config:warRoom) uses a link
  from site.config.ts, and [text](/troubleshooting/) links to a hub page.
-->

Almost every send-back in the first batch came from **how the conversation was run, recorded and uploaded** — not from the ratings. Run this list before you submit.

> [!IMPORTANT]
> **Before Turn 1:** turn on Do Not Disturb, start the screen recording, then open the assigned app. One extra greeting, or a recording that starts after you pick the agent, can mean redoing the whole run.

## 📱 1. Use the right app and copy Turn 1 exactly

Use the native mobile app on the **iOS or Android device your tab assigns**. A phone browser or web version does not count.

| Agent | Where to run it |
| --- | --- |
| **Agent Gemini** | Gemini app → select **Gemini 4 Hydrogen**. If it is not available, use **Gemini 4 Carbon** at the **same effort level**. |
| **Muse** | Muse app |
| **Dots** | ChatGPT app → open the **Dot tab**. A normal ChatGPT chat is the wrong agent. |

Start a **fresh chat** in each app — earlier conversations must not appear above Turn 1. Send the **Initial Prompt (`initial_prompt_native`) exactly as written**: don't add "Hi" or "Hey Dot", don't fix typos, shorten it, or send anything first. An edited Turn 1 fails the task even when the meaning is the same, so the whole conversation has to be redone. If you already sent a different opener, restart that agent in a fresh chat with a new recording.

## 💬 2. Follow the next steps to the end

Respond to what the agent actually says. If it asks you to connect Gmail (or similar) for a required step, complete it and continue. If it refuses or misunderstands, clarify and give it a fair chance to recover. Keep going until the user_goal is reached or the agent repeatedly cannot proceed. Write follow-ups in your own words, and never send template text or placeholders like `[paste here]` as a prompt.

## 🎥 3. Record the exact conversation you rated

Make a **separate recording for each agent**. Start before you open the app, show the agent selection (for Agent Gemini, the model **Gemini 4 Hydrogen**, or **Gemini 4 Carbon** if Hydrogen is not available), and record every turn through the final reply.

- If your phone splits the video, upload **every part, in order**, under that agent.
- Don't upload the same video in all three slots, and don't swap recordings between Agent Gemini, Muse and Dots.
- The recording must be of the conversation you rated — not an earlier or second attempt.

## 📄 4. Check the link and the trajectory PDF

Paste the conversation's **real public share link** in the matching agent's field — not the browser address bar, a file link, a flipbook or a Library link.

- Muse has no Share button: publish a shareable page for the link (see [Troubleshooting](/troubleshooting/)). If **Muse or Dots on iOS** can't produce a link, say so in that link field (for Dots, for example: `Dots on iOS did not provide a conversation share link.`). A full recording is still required. For any other link problem, send your task_id to a QM and wait.
- The **trajectory PDF** (named `trajectory_a.pdf`, `b` for Muse, `c` for Dots) must **start with your Initial Prompt** and contain **every prompt and every reply, in order and in full**. Watch for collapsed prompts, text hidden behind the app header, and missing turns. Never upload a summary, a reconstruction, an AI-written transcript, or an unrelated document.

## ⭐ 5. Ground every rating in that agent's run

Write the issues, rubric grades and justification from the conversation you actually had. Verify turn numbers and open any file you cite; only reference files, photos and actions that appear in that run.

- A model with **any factual error cannot be rated 5** (Very satisfied).
- In **Detail of issues**, copy the **exact bracketed L3 tag** from the taxonomy, and put the matching turn numbers in the separate Turns field. Each issue must belong to the correct agent (see [the issue taxonomy](section:6)).

## 🔒 6. Protect privacy (Evidence Check)

Sign in **before** you start recording so the demo-account credentials never appear on screen. Turn on **Do Not Disturb**. Watch for names or emails in the share sheet, notification previews, contact lists, other apps, personal accounts and private photos — in both the recording and the PDF.

> [!CAUTION]
> **Integrity.**
> Write your own ratings. Using any AI — including the agents you're evaluating — to write them, or uploading unrelated files as evidence, leads to removal from the project.
