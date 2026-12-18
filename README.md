# Beekeeper Hub

Everything a Beekeeper contributor needs, **one step at a time**: set up, run and record the task, rate it, check it, and get help. It's built for people who skim: pictures and videos first, short words after. Newcomers start with **Start now**, six steps from zero to the first task. Every page opens with an "In short" box, the hard parts are step-by-step guides with pictures, and a few questions lead to the answer to select.

> The hub restates the Beekeeper guidelines, which are not public. The official guidelines in the task are the source of truth.

## Open it

- **Online:** https://jp-999.github.io/beekeeper-hub/ (published from the team's repository, jp-999/beekeeper-hub). Addresses from the old hub, such as /troubleshooting/, still open the same page.
- **As one file:** `dist/beekeeper-hub.html` holds the whole hub, pictures included. Open it in any browser. Videos play in the page and stream from the live hub, so they need a connection.
- **In Claude:** `dist/claude/` is the hub as a Claude artifact: the page plus its own copies of every picture and video (artifacts can't load files from other sites). Publish the whole folder; `dist/claude/files.json` lists its files.

## What's in it

Six categories. On a computer they're in the left rail; on a phone they're the tabs at the bottom, with each category's pages as chips at the top.

| Category | Pages |
|---|---|
| **Start** | Home (an animated picture of a task, how a task works in five steps, the videos to watch first, what you get here) · Start now (six steps from zero to your first task, each with a picture or a video, a Done tick and a ready checklist) · Videos (every walkthrough, playing right in the page, by model and phone) · What's new |
| **Task** | The task, step by step (pick Canada, Australia or the UK and walk every screen in order) · Play the user (one page, no Next or Back: first what every task gives you, in the order you use it (Turn 1 and the next steps, then the user goal, then the turn count, then what only some tasks add); then one made-up task played as a real chat in seven short levels, each opening with one rule: the model replies in full and you pick the message you would send, out of three; the move you made is named after you send it, a wrong pick says why, and the hard rules come in red. Under the chat, "Your ingredients, and how you spend them" shows what you did with each part of the task. The link to the next guide appears once the game is won) · Record the conversation (what to record, and what waits until you stop) |
| **Rate** | Satisfaction & issues · Rubric · Country fit · Ranking & SxS · Tag finder |
| **Check** | Hive Tool, step by step · Common errors (one row per error, to tick before your next attempt) · Before you submit (checklist) · Rated examples · How QC reviews (pick a score to see only what earns it, or list every outcome by score, worst or best first, with a search) |
| **Troubleshooting** | Quick-Self Help first (type your problem, get the written answer; a few examples to tap under the box), then one page per issue, with its screenshots at full size: Link and PDF (a flow chart of what each agent needs, in the hub's model colours with each model's letter: A blue, B gold, C green; with the PDF prompt and a Copy button, then the common questions and how to tell Muse's published page from its PDF offer) · Can't open Agent Gemini · Reset an agent. On a phone the tab is called Fix. The list of all issues is not in the menu; it still opens at `#troubleshooting`, for old links and the breadcrumb. |
| **Help** | Get help (War Room, office hours, QMs and their hours, threads on OC, which one to use) · Ask the QM team (how to report a problem through the support form: the form button first, each question with a screenshot of the real form, the two routes with examples, and what to expect) · Full guidelines (all 14 sections) · Send feedback (writes the message for the CB and opens the place to post it) |

The **guides** (Record, Satisfaction, Rubric, Country fit, Ranking, Hive Tool) show one step at a time, or all of them. Each step has a short explanation, *Do* and *Don't*, a picture, video or annotated example, and a link to the full rule. Rubric, Country fit and Satisfaction start with a **decision helper**: answer two or three questions and it tells you what to select and what to write.

The switch at the top right turns the hub light or dark and remembers the choice; until then it follows the device. Steps slide in, pictures build up piece by piece, and a bee rides each progress bar, flies along the Play the user road and waits on your next Start now step. All of it stops when the device asks for less motion, and none of it prints.

Search (press `/`) covers every page, guide step, guideline section, video and QM. Ticked checklists, guide positions and your phone type are remembered in the browser only.

**Quick-Self Help, the Troubleshooting FAQ** (`#faq`; an older link to one answer, `#troubleshooting/faq-…`, still opens it; `#troubleshooting` is now only the list of step-by-step fixes): a CB types their problem and the matching questions narrow as they type ("Gemini" shows only Gemini questions, "Gemini link" only those about its link), with the best answer shown at once under the list and a button that opens the right page of the hub. It forgives capitals, typos ("gemni lnk" says *Showing results for gemini link*), plurals, word order, words run together and filler words, so a whole question works too ("where do I find the Gemini link?"). Nothing is generated: the questions and answers are written by the team in [`content/faq.json`](content/faq.json). When the FAQ has little for the words typed, it lists the hub's pages that match; with nothing at all, it says *No results found*. Every answer has its own link (`#troubleshooting/faq-<id>`), and the hub's top search shows the best answers first, typos and all. The amber **FAQ** button in the header (on every page, on phones too) and the `?` key open it with the cursor in the box; the menu lists it as *FAQ & troubleshooting*. The search code is in `src/faq.js`.

**Ask the QM team** is **switched off for now** (`content/site.json` → `"features": { "askForm": false }`): the support-form guide, its menu entry, its home and Help buttons, its search entries and the FAQ answers marked `"needs": "askForm"` are left out, the FAQ's other answers send CBs to the War Room or a QM's DM on the Outlier Community, and `#ask` (or `/ask/`) opens Get help. Set it to `true` to bring it all back. When on, it opens from the home page's hero, the Help page and search. Its words, the form's link and its screenshots are in [`content/guides/ask.mjs`](content/guides/ask.mjs); the screenshots are in `media/ask/` and load only when the page is opened. Click or tap one to see it full size.

## Changing the content

| To change… | Edit |
|---|---|
| Links: War Room, OC threads, the official guidelines, Hive Tool, the survey | `content/site.json` → `links`. A link with `"url": null` shows as "not published yet", never as a broken link. |
| Feedback | `content/site.json` → `links.feedbackForm`: a form for hub feedback. While it is `null`, Send feedback points to the Beekeeper channel. |
| Office hours | `content/site.json` → `officeHours.sessions`: `{ "title": "…", "when": "Mon and Thu, 3 PM UTC", "url": "https://…" }`. While the list is empty, the page points to the OC threads. |
| QMs and their hours | `content/site.json` → `qms`: `name`, `contact` (OC handle) and `url`, `days`, `hours` (as posted, shown as is), and for working out the reader's own time and who is online now, `tz` (`America/Los_Angeles` for PST), `from` and `to` (24-hour, `19:00` to `02:00` runs past midnight). Leave `from`/`to` out while the hours aren't posted. `qmsAsOf`: the date the list was last checked. |
| Videos | `content/site.json` → `videos`. `group` is "Start here", "Per model" (with `model` and `os`) or "Short clips". `poster` is the picture shown before it plays (`media/posters/`), `claude` the copy the Claude version carries (`media/v/…`, made by `scripts/media.sh`), and `file` what the one-file version streams when it isn't `src`. Every video plays in the page in all three versions. |
| Play the user | `content/guides/role.mjs`: the made-up task is written once (`task`), and so is the story (`story`: its beats, the goal and the skip arrow). `game` holds the `levels` (one rule each, the turn it starts at, what it reveals and the move it names) and one round per model reply: the reply, the three `ways` to answer it (one `ok`, the others with the reason they are wrong), and the move and reason shown after you send. In `src/components.js`, `BH.gameInner` and `BH.gamePick` are the game; `storymap` draws the road at a `stage`, left to right on a computer and top to bottom on a phone. |
| Start now | `content/guides/start.mjs`: the journey (each step: `title`, `text`, an optional `video`, `visual`, `warn` and `links`), the three models, and the ready checklist |
| The step-by-step guides and decision helpers | `content/guides/*.mjs`, one file per guide. Each step: `title`, `text`, `do`, `dont`, an optional `visual` (a picture, a video, an annotated example, or a drawn phone screen: `{ "kind": "phone", "variant": "record" }`) and `more` (the full rule). |
| The guidelines, Common errors, Troubleshooting, Help, What's new | `content/source/*.md`, copied from the team's Beekeeper hub. `[text](section:2#evidence-rules)` links to a guidelines section, `[text](config:warRoom)` to a link in `site.json`, `- [ ]` makes a checklist line. In `troubleshooting.md`, every `## ` heading is an issue with its own page and menu line (a short menu name can be set in `TS_NAV` in `src/pages.js`); `## Still stuck?` closes every issue's page. A ` ```flow ` block there draws a flow chart, one box per line: `start:`, then each `agent Name` with its indented `ask:`, `yes:`, `no:` (and an optional `stop:` warning indented under one of them; an agent with only a `no:` goes straight to it), then the shared `step:` with its `prompt:` (shown with a Copy button), `ask:`, `yes:`, `no:`. The chart has its own colours for the light and dark themes (`.fc` in `src/styles.css`). |
| (for reference) | `content/source/start.md` and `onboarding.md` are the team's original onboarding pages, which the Start now journey was written from. The build doesn't use them. |
| The task walkthrough and the QC guide | `content/task-simulation.json`, `content/qc-guide.json` |
| The Troubleshooting FAQ (Quick-Self Help) | `content/faq.json` → `examples` is the "Try one" row under the box (each must find an answer). `entries`: Each entry: `id` (unique, lowercase-with-hyphens; never rename one, it is the link to the answer), `topic` (one of `topics`), `question` (how a CB would ask it, ending with `?`), `phrasings` (other ways people type the same problem), `tags` (lowercase keywords; name a model only if the entry is about it), `answer` (Markdown: `**bold**`, lists), `links` (hub addresses such as `g2-getting-the-conversation-link`, `troubleshooting/resetting-an-agent`, `record/step-6`; the first is the main *Open* button), `source` (where the answer comes from, for reviewers), and optionally `error` (the Common errors number) and `note` (for the team only, never shown). `popular`: the questions shown before anyone types. `synonyms`: groups of words that find each other, such as `["recording", "video"]`. Add, edit or remove entries without touching any code. |
| Switching the support form off or on | `content/site.json` → `features.askForm` (`false` hides Ask the QM team everywhere, `true` brings it back). In `content/faq.json`, an entry with `"needs": "askForm"` shows only while the form is on. |
| Pictures | `media/`. Use PNG, JPEG or WebP. |

Then run `npm run build` and `npm test`. The test fails on any link to a page, section or sub-section that doesn't exist, any FAQ entry with a missing field, an unknown topic or a link to nowhere, any missing picture, poster or video, a Claude version that would load anything from another site, and any decision helper that doesn't reach an answer.

## Building

```bash
npm install
./scripts/media.sh # once, and when a video changes: the video copies and posters (needs ffmpeg)
npm run build      # dist/index.html (the site), dist/beekeeper-hub.html (one file), dist/claude/ (for a Claude artifact)
npm test           # content and link checks
npm run test:ui    # every page in a browser, desktop and phone (needs Playwright)
```

No framework: the page is plain HTML, CSS and JavaScript in `src/`, and `scripts/build.mjs` packs it with the content into one file. The Markdown is rendered at build time by `marked`.

The three versions differ only in where their media come from: the site loads pictures and videos from `media/`; the one-file version carries its pictures inside it and streams videos from the web; the Claude version carries its own copies of everything, with smaller copies of the long videos made by `scripts/media.sh` (into `dist/media-claude/`, not kept in the repository). Without them the build still works and the checks still pass (GitHub Actions has no copies); it notes that `dist/claude/` is missing those videos. The animated pictures (the home page's task, the phone screens) are drawn in `src/art.js`, so they cost nothing to load.

## Links to a part of the hub, and the knowledge file

- **Links to a part of a page:** `#page/section` opens a page at a section, for example `#common-errors/section`. A troubleshooting issue is its own page at `#troubleshooting/resetting-an-agent`, and a part of it is `#troubleshooting/resetting-an-agent/muse` (the knowledge file links to parts this way). `#guide/step-N` opens a guide at a step, for example `#record/step-6`. Guidelines sections keep `#g2-section`.
- **`kb.json`:** every build writes the hub as a knowledge file: each section with its exact link and full text, plus the project's key links. It's published beside the site at https://jp-999.github.io/beekeeper-hub/kb.json. A test checks that every link in it opens a real place in the hub.
- **CB support:** [`support/`](support/) has the Google Form and Sheet that sort CBs' problems and draft replies from `kb.json` with Claude. See [support/README.md](support/README.md).

## Publishing

`.github/workflows/deploy.yml` runs on every push to `main`: it builds and checks the hub, saves `dist/beekeeper-hub.html` when it changed, and publishes to GitHub Pages once Pages is on (**Settings > Pages > Source: GitHub Actions**). A GitHub Pages site is public.

## History

This repository was the Beehive CBs Hub. The Beekeeper rebuild replaced it; the Beehive version is kept on the branch `beehive-hub-before-rebuild` and in the original repository.
