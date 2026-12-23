# Beekeeper Hub

Everything a Beekeeper contributor needs, **one step at a time**: set up, run and record the task, rate it, check it, and get help. It's built for people who skim: pictures and videos first, short words after. Newcomers start with **Start now**, six steps from zero to the first task. Every page opens with an "In short" box, the hard parts are step-by-step guides with pictures, and a few questions lead to the answer to select.

> The hub restates the Beekeeper guidelines, which are not public. The official guidelines in the task are the source of truth.

## Open it

- **Online:** https://jp-999.github.io/beekeeper-hub/ (published from the team's repository, jp-999/beekeeper-hub). Addresses from the old hub, such as /troubleshooting/, still open the same page.
- **As one file:** `dist/beekeeper-hub.html` holds the whole hub, pictures included. Open it in any browser. Videos play in the page and stream from the live hub, so they need a connection.
- **In Claude:** `dist/claude/` is the hub as a Claude artifact: the page plus its own copies of every picture and video (artifacts can't load files from other sites). Publish the whole folder; `dist/claude/files.json` lists its files.

## What's in it

Eight sections, in this order. **Onboarding** and **Troubleshooting** always stay open; Start, Task, Rate, Quality and Help are menus that slide open one at a time (the section of the page you're on opens by itself). On a phone, the bottom bar has **Home · Onboarding · Quick help · Menu**: Menu slides up a sheet with every section, and the pages of the section you're in sit as chips at the top.

| Section | Pages |
|---|---|
| **Home** | An animated picture of a task, **Quick-Self Help** (sparkling, with two bees), **Hive Tool** and the **Video splitter** side by side, the **Onboarding** card (its six steps, with a bee hopping along them), how a task works in five steps, the videos to watch first, what you get here. When something is new, a **New** window says so, once |
| **Onboarding** (open) | Built from the team's *Outlier Platform Quick Guideline* doc, one page per section, in its order and with its names: Outlier Dashboard · Outlier Community (OC) · War Room (WR) · Account setup and subscriptions · Common issues or questions (Q&A) · Before starting your first task. The overview welcomes newcomers and maps what the hub includes (the doc's "Beekeeper Hub" section). A honeycomb trail with a bee shows where you are; pages you've read are ticked. |
| **Start** | What's new (the five latest, older ones folded) · Start now (four steps: the webinar, your phone, a whole task on video, your first task) · Outlier platform (opens Onboarding) · Videos |
| **Task** | The task, step by step (pick Canada, Australia or the UK and walk every screen in order, in short numbered steps) · Play the user · Record the conversation · Video splitter (a recording too big to upload becomes parts that fit the upload limit the CB picks: 500 MB, 1 GB, 2 GB or 5 GB; with the file names the task asks for, on the CB's own device). It's in the top bar and on Home too |
| **Rate** | Satisfaction & issues · Rubric · Country fit · Ranking & SxS · Tag finder |
| **Quality** (was Check) | Hive Tool, step by step · Common errors (each error in a line or two, with *How to fix*) · Checklist (one tick line per check, each linking to its rule) · Rated examples · How QC reviews |
| **Troubleshooting** (open) | **Quick-Self Help** (the FAQ, first) · Can't open Gemini · Reset an agent (a tab per agent, with its screenshot) · Link & PDF (what goes in each model's Conversation Link field, Muse's shareable page, the trajectory PDF) |
| **Help** | Get help (War Room, office hours, QMs and their hours, threads on OC, what to put in your message) · Full guidelines (all 14 sections) · Send feedback |

**One place per rule.** Each rule that used to be repeated across pages now lives in one place, and other pages say it in a line with a link: recording from the home screen to the last reply, Do Not Disturb and file names (Record the conversation), Turn 1 word for word (Play the user), resetting an agent, each model's Conversation Link and the trajectory PDF (Troubleshooting), subscriptions and reimbursement (Onboarding · Account setup). The Full guidelines stay the official reference, section by section.

The **guides** (Record, Satisfaction, Rubric, Country fit, Ranking, Hive Tool) show one step at a time, or all of them. Each step has a short explanation, *Do* and *Don't*, a picture, video or annotated example, and a link to the full rule. Rubric, Country fit and Satisfaction start with a **decision helper**: answer two or three questions and it tells you what to select and what to write.

The switch at the top right turns the hub light or dark and remembers the choice; until then it follows the device. Steps slide in, pictures build up piece by piece, and a bee rides each progress bar, flies along the Play the user road and waits on your next Start now step. All of it stops when the device asks for less motion, and none of it prints.

Search (press `/`) covers every page, guide step, guideline section, video and QM. Ticked checklists, guide positions and your phone type are remembered in the browser only.

**Quick-Self Help** (`#troubleshooting`): a CB types their problem and the matching questions narrow as they type ("Gemini" shows only Gemini questions, "Gemini link" only those about its link), with the best answer shown at once under the list and a button that opens the right page of the hub. It forgives capitals, typos ("gemni lnk" says *Showing results for gemini link*), plurals, word order, words run together and filler words, so a whole question works too ("where do I find the Gemini link?"). Nothing is generated: the questions and answers are written by the team in [`content/faq.json`](content/faq.json). When the FAQ has little for the words typed, it lists the hub's pages that match; with nothing at all, it says *No results found*. Every answer has its own link (`#troubleshooting/faq-<id>`), and the hub's top search shows the best answers first, typos and all. The amber **FAQ** button in the header (on every page, on phones too) and the `?` key open it with the cursor in the box; the menu lists it as *Quick-Self Help*, first in Troubleshooting. **Ctrl+F** (⌘F on a Mac) on any page opens it over the page instead of the browser's find; pressed again, the browser's own find opens. The search code is in `src/faq.js`.

**Ask the QM team** is **switched off for now** (`content/site.json` → `"features": { "askForm": false }`): the support-form guide, its menu entry, its home and Help buttons, its search entries and the FAQ answers marked `"needs": "askForm"` are left out, the FAQ's other answers send CBs to the War Room or a QM's DM on the Outlier Community, and `#ask` (or `/ask/`) opens Get help. Set it to `true` to bring it all back. When on, it opens from the home page's hero, the Help page and search. Its words, the form's link and its screenshots are in [`content/guides/ask.mjs`](content/guides/ask.mjs); the screenshots are in `media/ask/` and load only when the page is opened. Click or tap one to see it full size.

**Private usage counts and feedback** (for the hub's admins): the hub posts small anonymous batches (pages and sections opened, Quick-Self Help opens, searches and answers) and the feedback CBs send from its own form (a rating, the words, and "Was this page helpful?"). They go, URL-encoded, to the team's Google Form, which only carries them into a private tracker sheet, where `support/hub-collector.gs` checks them again. The hub holds only the form's public responder config (`content/site.json` → `analytics`). Common identifiers are masked, but free text can still contain personal details a CB types. No admin page is built into the hub: the sheet, behind Google's sharing, is the admin view. How it works and exactly what is and isn't kept: [`support/README.md`](support/README.md).

## Changing the content

| To change… | Edit |
|---|---|
| Links: War Room, OC threads, the official guidelines, Hive Tool, the survey | `content/site.json` → `links`. A link with `"url": null` shows as "not published yet", never as a broken link. |
| Feedback | Send feedback always sends from the hub's own form, through the Google Form set in `content/site.json` → `analytics` (`form`: its public `…/formResponse` address, `field`: its `entry.…` key). Empty `form` switches sending off. |
| Office hours | `content/site.json` → `officeHours.sessions`: `{ "title": "…", "when": "Mon and Thu, 3 PM UTC", "url": "https://…" }`. While the list is empty, the page points to the OC threads. |
| QMs and their hours | `content/site.json` → `qms`: `name`, `contact` (OC handle) and `url`, `days`, `hours` (as posted, shown as is), and for working out the reader's own time and who is online now, `tz` (`America/Los_Angeles` for PST), `from` and `to` (24-hour, `19:00` to `02:00` runs past midnight). Leave `from`/`to` out while the hours aren't posted. `qmsAsOf`: the date the list was last checked. |
| Videos | `content/site.json` → `videos`. `group` is "Start here", "Per model" (with `model` and `os`) or "Short clips". `poster` is the picture shown before it plays (`media/posters/`), `claude` the copy the Claude version carries (`media/v/…`, made by `scripts/media.sh`), and `file` what the one-file version streams when it isn't `src`. Every video plays in the page in all three versions. |
| Play the user | `content/guides/role.mjs`: the made-up task is written once (`task`), and so is the story (`story`: its beats, the goal and the skip arrow). `game` holds the `levels` (one rule each, the turn it starts at, what it reveals and the move it names) and one round per model reply: the reply, the three `ways` to answer it (one `ok`, the others with the reason they are wrong), and the move and reason shown after you send. In `src/components.js`, `BH.gameInner` and `BH.gamePick` are the game; `storymap` draws the road at a `stage`, left to right on a computer and top to bottom on a phone. |
| Start now | `content/guides/start.mjs`: the journey (each step: `title`, `text`, an optional `video`, `visual`, `warn` and `links`), and `ready` (the link to Onboarding's checks) |
| Onboarding | `content/guides/onboarding.mjs`: the overview (`welcome`, the `hub` map) and one entry per page in `pages`, each a list of `blocks` (`tiles`, `shots`, `steps`, `list`, `where`, `callout`, `live`, `models`, `rules`, `money`, `qa`, `checklist`, `finish`). Words only: `src/sections.js` draws them. The three models' cards are in `models`. |
| The Troubleshooting fixes | `content/guides/fixes.mjs`: Can't open Gemini (`gemini.first`, the fixes to try in order in `gemini.tries`, and `gemini.tell`), Reset an agent (`reset.models`: steps and screenshot per agent), Link & PDF (`link.flow`: the flow chart, one box per line, drawn by `flowChart` in `scripts/build.mjs`; `link.models`: what each model's Conversation Link field gets; `link.questions`; `link.muse` with the published page vs PDF table; `link.pdf`), and the required-artifacts note (`artifacts`). |
| The step-by-step guides and decision helpers | `content/guides/*.mjs`, one file per guide. Each step: `title`, `text`, `do`, `dont`, an optional `visual` (a picture, a video, an annotated example, or a drawn phone screen: `{ "kind": "phone", "variant": "record" }`) and `more` (the full rule). |
| The guidelines, Common errors, the Checklist, Get help, What's new | `content/source/*.md`. `[text](section:2#evidence-rules)` links to a guidelines section, `[text](config:warRoom)` to a link in `site.json`, `[text](/reset/)` to a hub page and `[text](/role/#step-2)` to a guide's step; `- [ ]` makes a checklist line. No em dashes in hub text (the test checks). |
| The task walkthrough and the QC guide | `content/task-simulation.json`, `content/qc-guide.json` |
| Quick-Self Help (the FAQ) | `content/faq.json` → `examples` is the "Try one" row under the box (each must find an answer); `entries`: Each entry: `id` (unique, lowercase-with-hyphens; never rename one, it is the link to the answer), `topic` (one of `topics`), `question` (how a CB would ask it, ending with `?`), `phrasings` (other ways people type the same problem), `tags` (lowercase keywords; name a model only if the entry is about it), `answer` (Markdown: `**bold**`, lists), `links` (hub addresses such as `g2-getting-the-conversation-link`, `reset`, `link-pdf/muse`, `questions/q-pausing`, `record/step-6`; the first is the main *Open* button), `source` (where the answer comes from, for reviewers), and optionally `error` (the Common errors number) and `note` (for the team only, never shown). `popular`: the questions shown before anyone types. `synonyms`: groups of words that find each other, such as `["recording", "video"]`. Add, edit or remove entries without touching any code. |
| Switching the support form off or on | `content/site.json` → `features.askForm` (`false` hides Ask the QM team everywhere, `true` brings it back). In `content/faq.json`, an entry with `"needs": "askForm"` shows only while the form is on. |
| The Video splitter | `src/splitter.js` is the page. `BH.splitter` at its top holds the upload limits to choose from, in MB (`limits`), the one it starts on (`usual`) and what a smaller copy keeps (`small`). Each part stays 1% under the limit. `src/mp4.js` reads, splits and shrinks MP4 and MOV files, with no library. |
| The **New** window on Home | `content/site.json` → `announce`: the `title`, `text` and `button`, the small line under them (`where`), the page it opens (`route`) and the last day it shows (`until`). Each person sees it once; a new `id` shows it to everyone again. After it closes, a bee flies to the page's button (if it has one in the top bar or on Home), and small New tags mark the page in the menu and on Home until it's opened. Take the block out for no window. `src/news.js` draws it: the Video splitter has its own picture, any other page shows its icon. |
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

- **Links to a part of a page:** `#page/section` opens a page at a section, for example `#link-pdf/pdf` or `#reset/reset-muse`. Addresses that moved in the Dec 2026 reorganisation (such as `#troubleshooting/resetting-an-agent` or `#platform`) still open their new place: the list is `MOVED` in `scripts/build.mjs`. `#guide/step-N` opens a guide at a step, for example `#record/step-6`. Guidelines sections keep `#g2-section`.
- **`kb.json`:** every build writes the hub as a knowledge file: each section with its exact link and full text, plus the project's key links. It's published beside the site at https://jp-999.github.io/beekeeper-hub/kb.json. A test checks that every link in it opens a real place in the hub.
- **CB support:** [`support/`](support/) has the Google Form and Sheet that sort CBs' problems and draft replies from `kb.json` with Claude. See [support/README.md](support/README.md).

## Publishing

`.github/workflows/deploy.yml` runs on every push to `main`: it builds and checks the hub, saves `dist/beekeeper-hub.html` when it changed, and publishes to GitHub Pages once Pages is on (**Settings > Pages > Source: GitHub Actions**). A GitHub Pages site is public.

## History

This repository was the Beehive CBs Hub. The Beekeeper rebuild replaced it; the Beehive version is kept on the branch `beehive-hub-before-rebuild` and in the original repository.
