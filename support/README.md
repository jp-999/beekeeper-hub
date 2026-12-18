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

---

# Beekeeper Hub · private usage counts and feedback

A second, separate sheet for the hub's admins: which pages and sections CBs open, how they use Quick-Self Help (what they type, which answers they open, which searches find nothing), and their feedback (the Send feedback form, with a rating, and "Was this page helpful?").

## How it gets there

1. **In the hub** ([`src/track.js`](../src/track.js)), CBs type and press **Send feedback** in the hub's own form. They never see a Google Form, a link to one or a copy-and-post step.
2. The hub posts its anonymous JSON envelope, `{ hub: 'beekeeper', v: 'web' or 'file', events: [...] }`, **URL-encoded under the form's one field**, to the team's Google Form at its public `formResponse` address. It uses `fetch` with `no-cors`, no credentials and no referrer. That is the only way out: no beacon and no web app.
3. **The form only carries it**: its responses land in the private tracker sheet, in the **Hub intake** tab, under one required paragraph question, **Hub submission**.
4. **On form submit**, the sheet's bound script runs `onHubFormSubmit` ([`hub-collector.gs`](hub-collector.gs)). It hands the cell to `doPost`, which checks every field again and writes the rows to **Events** and **Feedback**. Each response is processed once: the cell gets the note *Processed* or *Ignored*, and the payload is never logged.

The hub holds only the form's public responder config, in `content/site.json` → `analytics`: `form` (the `…/formResponse` address) and `field` (`entry.1946183020`). The sheet's ID and every private address stay out of the hub and out of this repository.

## What it keeps, and what it never keeps

- **Kept:** the page and section opened, a menu opened, and how Quick-Self Help was opened (header button, home button, Ctrl+F, the `?` key, the phone tab). Also what was typed in it once the typing pauses, how many answers it found and the first one, and the answer opened. Then feedback: what it's about, the page, a 1 to 5 rating or "helpful", and the words. Finally, phone or desktop, and the hub version (website, one file, or the Claude version). The sheet adds the time each response arrives.
- **Never sent:** accounts, Outlier IDs or usernames, cookies, stored IDs, the browser or device, or the time on the CB's clock. Requests go without credentials or a referrer, and the tracker stores no account or IP fields.
- **Cleaned twice** (in the hub, then again in the script): searched text is cut to 80 characters and written feedback to 1,000. Anything that looks like an email, a link, an @handle, an ID or a long number becomes `[email]`, `[link]`, `[name]`, `[id]` or `[number]`. A cell never becomes a formula.
- **Free text can still contain personal information.** The cleaning only masks common identifiers. A name typed in a sentence, or any other detail a CB writes, is kept as written. The form asks CBs to leave out names, emails and IDs.
- **Usage counts are best effort and never in the way.** They go in small batches in the background and when a page closes. Each request stays under 16,000 encoded characters and 40 events. Counts are kept while offline and sent once the connection is back; a request that fails is dropped. Browsers set to *Do Not Track* or *Global Privacy Control* send no usage counts. Feedback a CB writes and sends on purpose still goes from them.
- **Feedback goes at once, in its own request,** and the page says what happened. Google's answer to a no-cors request can't be read, so the hub says **sent**, never received. Offline, or if the request fails, nothing is cleared: the words stay in the box and in that browser tab until they are sent.
- **The Claude version** sends no usage counts and shows no "Was this page helpful?". Its Send feedback is the same form. If Claude's sandbox stops the request, the page says so plainly and keeps the words.
- **Who sees it:** only people the sheet is shared with. There is no admin page in the hub: a password inside a public page can't really protect anything, so the sheet itself, behind Google's sharing, is the admin view.

## Set it up

**Already installed for the live tracker**: the Summary, Events and Feedback tabs, the **Hub intake** form tab, and its submit trigger. The steps below are for setting it up again, or in another tracker.

1. In the tracker sheet, open **Extensions → Apps Script**. Paste all of [`hub-collector.gs`](hub-collector.gs) and click **Save**.
2. Choose **setup** and click **Run**, then allow it to edit this sheet. It makes three tabs: **Summary** (nine live tables), **Events** and **Feedback**. It writes each formula with the sheet's own separator: `;` for Italian, `,` for English.
3. Make a Google Form with one required **Paragraph** question named exactly **Hub submission**. Link its responses to this sheet, in a tab named **Hub intake**: its column B header must read *Hub submission*.
4. Run **enableHubIntake** once. It installs a single *On form submit* trigger for `onHubFormSubmit`, for this tracker only, and never adds a second one.
5. In the hub, set `content/site.json` → `analytics.form` to the form's public `…/formResponse` address and `analytics.field` to the question's `entry.…` key. Then build and publish the hub as usual.

To switch it off, empty `analytics.form` (the hub then sends nothing). To start over, delete the rows in **Events** and **Feedback**.

## Reading the Summary

Pages opened · Sections · Menus opened · How Quick-Self Help is opened · Top searches · **Searches with no results** (the gaps to fill in `content/faq.json`) · Answers opened · Average rating per page · "Was this page helpful?" per page.

## Checking it without Google

```bash
node --test support/test-collector.mjs
```

It checks that a batch becomes the right rows, that personal details are masked, that junk and floods are refused and that no cell becomes a formula. It also checks that the hub and the script clean text the same way, that setup builds the Summary for `;` and `,` locales, and that the hub's URL-encoded requests stay in bounded batches. Finally, it runs the requests end to end through a form row, `onHubFormSubmit` and `enableHubIntake`, with fakes in place of Google.

`npm run test:ui` checks the same in a browser. Every request to Google is answered by the test itself, and the browser has no way out to the network, so tests never send anything.
