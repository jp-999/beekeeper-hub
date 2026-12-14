# Beekeeper · CB Support

A Google Form where CBs report a problem, and a Google Sheet that sorts every report for the team. For most task questions, Claude drafts a short, human reply from the Beekeeper Hub with a link to the exact section that answers it. The QM copies it and DMs the CB, and the CB learns to look in the hub first.

| Colour | Means | What the team does |
| --- | --- | --- |
| 🔴 **Admin needed** | Only an admin can fix it: disabled or removed, can't see tasks, payments, account or app access, a hub or Hive Tool bug. | Admins check what "Note for the team" says, fix it, set Status to **Done**. |
| 🟢 **Copy & DM** | Claude answered it from the hub. | Copy **Suggested fix**, DM it to the CB on the Outlier Community, set Status to **Sent to CB**. |
| 🟡 **QM check** | The hub doesn't cover it, or the AI couldn't answer. | A QM replies. If the hub is missing something, the note says what. |

When a problem is finished, tick **Done**, the first column. The row turns grey, gets the date it was done, and puts your Google account in **Handled by** if that's empty. After 2 days, which you can change in **Settings**, it moves to the **📦 Archive** tab on its own. Untick it to open the problem again.

## Set it up (about 10 minutes)

1. Create a new Google Sheet (in a shared drive, if the team has one) and name it **Beekeeper · CB Support**.
2. **Extensions → Apps Script.** Delete the sample code, paste all of [`cb-support.gs`](cb-support.gs), and click **Save**.
3. In the toolbar, choose **setup** and click **Run**. Google asks for permission: the script makes the form, edits this sheet, and reads the hub and Claude. Click **Allow**.
4. Reload the sheet. A **CB Support** menu appears. Choose **Set Claude API key** and paste a key from [console.anthropic.com](https://console.anthropic.com) → API keys. It's kept in the script's settings, not in the sheet.
5. **CB Support → Add demo problems** shows it working on five sample problems. **Remove demo problems** clears them.
6. Share the **Form for CBs** link (in the **Settings** tab) in the Beekeeper channel and on the hub.

If CBs can't open the form, it's probably limited to your Google Workspace. Open the form (**Settings** tab → **Edit the form**) → **Settings → Responses** and turn off **Restrict to users in …**.

## What's in the sheet

- **Dashboard:** what's open in each colour, urgent problems, how many CBs asked without looking first, and the most-asked topics.
- **🔴 Admin queue:** every open problem only an admin can fix, from both tabs, most urgent first, with what to check. It updates by itself. Change the Status in the problem's own tab.
- **Task problems** and **Non-task problems:** one row per report, with a **Done** box. New reports and the half-hourly refresh sort them: open first, then P1 → P3, then oldest first. Finished rows turn grey and sink to the bottom until they're archived.
- **📦 Archive:** finished problems from both tabs, with when they were done and archived, and where they came from. Something archived by mistake? Select it and choose **CB Support → Restore selected archived problems**. It goes back to its tab as New.
- **Settings:** the form links, AI on or off, the model and effort, how many days before a finished problem is archived, and the last refresh.

## The form

Everyone gives their **Outlier Community username (Discourse)**, **Outlier ID**, **locale**, **phone and system version**, and whether it's stopping them from working. Then:

- **A task I'm working on:** task ID, where in the task, which model, the problem, and where they looked first.
- **Something else:** the kind of problem (disabled or removed, can't see tasks, payments, demo account or app access, the hub or Hive Tool, something else), the problem, and since when.

Screenshots go in as links. A file upload would make every CB sign in to Google.

## Priority

| | P1 | P2 | P3 |
| --- | --- | --- | --- |
| Task problems | stopping them from working | recording and evidence, or a send-back | everything else |
| Non-task problems | disabled or removed; can't see tasks; app access that's blocking them | payments; app access; anything else blocking them | the rest |

The rules are at the top of `priorityFor()` in the script, in plain code, so they're easy to change.

## The AI

- **Model:** Claude Opus 5.5 (`claude-opus-5-5`) at low effort. Both can be changed in **Settings**.
- **What it sees:** the problem, the task step, model or problem type, the locale and the phone. It also gets the best-matching hub sections from the hub's knowledge file, [`kb.json`](https://jp-999.github.io/beekeeper-hub/kb.json), plus the project's key links (War Room, guidelines, Hive Tool, the Agent Gemini survey). It **never** sees the CB's username, Outlier ID or task ID.
- **Links:** it can only link what it was given. Any other link is taken out before the reply reaches the sheet. Every link opens the exact hub section, for example `#troubleshooting/resetting-an-agent` or `#record/step-6`.
- **If Claude declines:** the request lets the API retry on a fallback model (`fallbacks: "default"`).
- **Cost:** about 3–4 cents per problem (≈4,000 tokens in and ≈1,000 out, at $4 and $20 per million tokens).
- **No key, or the API is down:** the row still gets the best-matching hub links and goes amber. The sheet retries every 30 minutes.
- **Always current:** the hub rebuilds `kb.json` on every change, so the AI sees a new or edited page within about 30 minutes.

## Changing the form

Edit questions in the form itself, but keep their titles. The script reads answers by title. If you rename one, change it in `Q` at the top of the script too.

## Checking the script without Google

```bash
node scripts/build.mjs && node --test support/test-support.mjs
```

The tests replace Google's services and the Claude API with fakes. They check four things:
- which hub sections real CB questions find;
- the priority and colour rules;
- that no personal details go to Claude;
- that invented links are removed, and that rate limits, a bad key and dropped connections are handled.
