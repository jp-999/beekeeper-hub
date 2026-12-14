<!--
  "Common errors" page. Edit freely: hub guidance distilled from the latest review round,
  not the official guidelines. Every "## " heading becomes an entry in "On this page".
  Links: [text](section:6) opens a guidelines section, [text](config:warRoom) uses a link
  from site.config.ts, and [text](/troubleshooting/) links to a hub page.
-->

Most send-backs come from the same few mistakes, and nearly all are about **how the conversation was run, recorded and uploaded**, not the ratings. **1–8 are the most common reasons tasks were sent back last batch**, from the QMs; 9–12 were caught in earlier reviews. Check each one before you submit. Questions? [Ask your QM](/contact/) anytime.

> [!WARNING]
> **Agent Gemini changed (6 Dec).** Use **Gemini (New)** from the sidebar, not the model picker. If the header shows Flash, Carbon, Neon, Hydrogen or Auto, the attempt fails, even if a send-back from before 6 Dec told you to use Hydrogen or Carbon.

> [!TIP]
> **Check your row with [Hive Tool](config:hiveTool) before submitting.** It lints your formatting, L2/L3 tags, rubric alignment, country fit, and ranking automatically.

## 🎥 Watch: the common-errors walkthrough

A short recording of the fixes below — how to run, record and upload a task so it passes. Watch it before your next attempt.

<video class="hub-video" controls preload="metadata" playsinline>
  <source src="https://static.remotasks.com/uploads/66968df6862b767b51d24db6/video1486904311.mp4" type="video/mp4" />
  <a href="https://static.remotasks.com/uploads/66968df6862b767b51d24db6/video1486904311.mp4">Download the recording</a>
</video>

## ⬆️ 1. Nothing of yours above Turn 1

Turn 1 must be **the first message of yours** in the conversation.

- **Reset the agent before every run** ([how to reset each one](/troubleshooting/#-resetting-an-agent)), so nothing from an earlier task or run carries over.
- **Agent Gemini (Gemini, New) keeps one continuous thread.** If you used it before, your earlier messages and its replies are still above your new Turn 1. **Scroll to the top on camera** and check.
- Typing "let's start a new thread" or "start fresh" into the chat **does not clear it**. It just adds another message of yours.
- **Finish the app's onboarding** (for example "Want to give me a name?") before you start the rated conversation.
- The model's own greetings, tips and check-ins are fine. Only **your** messages, or replies to something you asked earlier, are a problem.

## 💬 2. Answer the model's questions, and complete every next step

- If the model asks you something it needs (details, a document, "which one do you mean?"), **your next turn must answer it**. Made-up details are fine.
- If the model asks you to **connect Google Drive, Sheets or Calendar**, connect the **task account**. If you really can't, say so in a turn and ask for the result as a file. Don't close the sign-in and move on.
- If the model **refuses**, react to the refusal (rephrase, or ask why) before moving to the next step.
- **Cover every next step on the task card**, adapted to what the model actually said. Ignoring its questions, or skipping steps, invalidates the conversation.
- Write your turns in the **first person**, as the user. Never paste the step text itself ("The user might ask...") or another model's output into a prompt.

## 🎥 3. Record the whole run

- **Start recording on the phone's home screen**, open the app on camera, and select the model.
- **Keep recording until the last reply has finished.**
- The recording must show **the conversation happening**, not you scrolling through a finished chat.
- Don't cut the waiting time out. One recording per model, uploaded in that model's slot; if your phone splits the video, upload every part in order.
- Recordings that start inside the app, stop at Turn 1, stop before the last reply, or come from a different run than your PDF are sent back.

## 🙋 4. Only your own evidence

- **Every recording, PDF, screenshot and file must come from your conversation in this attempt.**
- If the task came to you from someone else, run every conversation yourself and **remove anything they uploaded**. "Model X is kept" in feedback means **your own** recording of that model, never someone else's files.
- Reusing another person's evidence leads to **removal from the project**.

## ⌨️ 5. Send Turn 1 exactly as given

- **Copy the pre-seeded prompt word for word**, and send nothing of yours before it.
- Don't drop words, don't add the "English reference (do not send)" line, and **don't send it twice**.
- Retyping or dictating changes words ("2020" for "2022", "Bateman Bay" for "Bateman's Bay"), and that invalidates the conversation.

## 📎 6. Upload every file the model made

- **Every file card the model shows is one upload**, named `model_x_turnN_fileM` (`model_a` for Agent Gemini, `model_b` for Muse, `model_c` for Dots).
- That includes **earlier versions** (a file in Turn 2 and again in Turn 4: upload both) and **canvases or text attachments**.

## 📱 7. Use the right app and spelling

| Model | Where to run it |
| --- | --- |
| **Agent Gemini** | Gemini app: open the **sidebar** and tap **"Gemini"** tagged **"New"**. No model picker. |
| **Muse** | Muse app |
| **Dots** | ChatGPT app: open the **Dot tab**. |

- **Agent Gemini = "Gemini" tagged New in the sidebar.** A Gemini chat with a model picker in the header (Flash, Carbon, Neon, Hydrogen or Auto) is the wrong one, and the attempt fails, even if an older send-back told you to use Hydrogen or Carbon. Your recording must show the **sidebar tap**.
- **Dots:** plain ChatGPT is the wrong experience. The Home tab, "Ask ChatGPT" and "6.2 Instant" are not Dots.
- **Run everything on the phone**, in each model's own app.
- **Write every turn in the task's locale spelling** (UK, Canada, Australia: "colour", "labour", "defence"), even when you reuse wording from the task card.

## 🔁 8. Fix what the feedback asked for

- Many tasks came back with **the same problem they had been sent back for before**.
- **Read the feedback and fix every point it lists** before you resubmit.

## 📄 9. Upload complete, readable evidence

- The PDF must show **every turn with every prompt readable**: no collapsed bubbles, no blank prompt boxes, no missing turns.
- Upload the **conversation export itself**, not a summary, a Notepad copy, or a screenshot of a different model.
- Check that large files **uploaded completely** — several PDFs were cut off during upload.
- Upload each file in its **own model's slot**.

## ⭐ 10. Rate the conversation you uploaded

Your ratings, issues and justifications must describe the conversation in **your** PDF and recording, not an earlier run.

- A **5 means you found no issues.** Before you give a 5, check the facts, especially figures, dates, prices, tax rates and legal rules, against an official source. A wrong fact the user could act on **caps that model at 3**.
- Don't list an issue the conversation doesn't show. **One false point in an issue line fails the line.**

## 🧾 11. Form format

- **Detail lines:** `#N: [Exact L3 tag] - what happened, in which turn`, one line per selected issue, in the same order as your issue fields. Use the exact tag label from [the taxonomy](section:6).
- **Rubric justifications:** cite the turn(s) and say why the criterion was or wasn't met.
- **Country fit:** check spelling against the task's locale. US spelling ("center", "labor", "favorite") in an en_CA or en_AU conversation is a Country fit issue. Write each Good or Bad comment as `[Category]: specific detail`.
- **Ranking justification:** name the best, middle and worst model, cite the turns, and name the tie-breaker if two models tie.

## 🔒 12. Privacy

- Turn on **Do Not Disturb** before recording.
- Keep personal emails, names, addresses, notifications and saved passwords off the screen and out of the clipboard.
