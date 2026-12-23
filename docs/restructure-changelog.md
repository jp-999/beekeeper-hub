# Beekeeper Hub restructure: change log

Phase 2 (restructure and clean-up) and Phase 3 (private usage counts and feedback), 18 Dec 2026, from the approved Phase 1 plan, then the team's pull request #7 merged in. Nothing was deleted silently: every piece below says where it went.

## In short

- **Eight sections.** Home, **Onboarding** (new, always open), Start, Task, Rate, Quality (was Check), **Troubleshooting** (new, always open), Help. Start, Task, Rate, Quality and Help are menus that slide open one at a time; the section of the page you're on opens by itself.
- **On a phone.** A bottom bar with Home, Onboarding, Quick help and Menu. Menu slides up a sheet with every section.
- **Onboarding** is the team's Platform Quick Guidelines doc, one page per section, in its order and with its names, with screenshots, a honeycomb trail and an eight-check list. Home has an Onboarding card.
- **Troubleshooting**: Quick-Self Help first (unchanged, and still on Home and Ctrl+F), then Can't open Gemini, Reset an agent and Link & PDF.
- **Home**: a Hive Tool button right of Quick-Self Help. Quick-Self Help itself is untouched.
- **Rule updates**: Agent Gemini's Conversation Link is "No share option in Gemini (New)"; Muse's link must always be provided; Dots stays N/A; the required-artifacts note is on the task pages, in Troubleshooting and in Quick-Self Help.
- **One place per rule**, shorter steps everywhere, and no em dashes in any hub text.
- **Phase 3**: anonymous usage counts and feedback to a private Google Sheet, built and tested, **off until the sheet's address is added**. No admin page in the hub.
- **The team's pull request #7**, merged in the hub's own look: Play the user as one page with a chat game, a flow chart on Link & PDF, 12 things to try on Can't open Gemini, "Try one" examples in Quick-Self Help.

## The new navigation

| Section | Pages |
| --- | --- |
| Home | Home (Quick-Self Help and Hive Tool side by side, the Onboarding card) |
| Onboarding (open) | Overview · 1 Outlier Dashboard · 2 Outlier Community (OC) · 3 War Room (WR) · 4 Account setup and subscriptions · 5 Common issues or questions (Q&A) · 6 Before starting your first task |
| Start (menu) | What's new · Start now · Outlier platform (opens Onboarding) · Videos |
| Task (menu) | The task, step by step · Play the user · Record the conversation |
| Rate (menu) | Satisfaction & issues · Rubric · Country fit · Ranking & SxS · Tag finder |
| Quality (menu, was Check) | Hive Tool · Common errors · Checklist · Rated examples · How QC reviews |
| Troubleshooting (open) | Quick-Self Help · Can't open Gemini · Reset an agent · Link & PDF |
| Help (menu) | Get help · Full guidelines · Send feedback |

The doc has seven sections. Its fourth, "Beekeeper Hub", is the Onboarding overview's map of the hub (the reader is already in it), so Onboarding has six pages, as the spec asks.

## Merged, and where each piece went

| What | Was | Now |
| --- | --- | --- |
| The Outlier dashboard (and its 2 screenshots) | Start › The Outlier platform | Onboarding › 1 Outlier Dashboard, merged with the doc's section 1 (Home, Marketplace, Earnings, Missions, Quality, Community, how to get to Beekeeper) |
| The Outlier Community (and its screenshot) | Start › The Outlier platform | Onboarding › 2 Outlier Community (OC), merged with the doc's section 2 (what's in the channel, where to ask) |
| The Beekeeper Hub card | Start › The Outlier platform | Onboarding › Overview, "This hub is your main reference" (the doc's section 4) |
| "Outlier platform" in the menu | its own page | kept in Start, and it opens Onboarding |
| Muse: get a shareable link | Help › Troubleshooting | Troubleshooting › Link & PDF › Muse: make the shareable page |
| Agent Gemini and Dots: no share option | Help › Troubleshooting | Troubleshooting › Link & PDF › the Conversation Link field, per model |
| Sharing your chats as a PDF | Help › Troubleshooting | Troubleshooting › Link & PDF › the trajectory PDF |
| Can't see or open Agent Gemini? | Help › Troubleshooting | Troubleshooting › Can't open Gemini (with the demo account, the sidebar, the header check and the survey) |
| Resetting an agent | Help › Troubleshooting | Troubleshooting › Reset an agent (a tab per agent, each with its screenshot) |
| Still stuck? | Help › Troubleshooting | a "Still stuck?" box on each Troubleshooting page, and Get help |
| Quick-Self Help (the FAQ) | Help › FAQ & troubleshooting | Troubleshooting, first; still at #troubleshooting, so every link and button to it works |
| "Which one?" table (13 rows) | Help › Get help | each row in its place: new to Outlier → Onboarding; Muse, Agent Gemini and Dots links → Link & PDF; messages above Turn 1 → Reset an agent; no Dot, Muse's weekly limit, a higher plan, account setup → Onboarding › Account setup; a task problem or an unfair score → Get help › What to put in your message; a doubt about the guidelines → Quick-Self Help and the War Room; a broken rubric criterion → Rubric. Every row also has an answer in Quick-Self Help. |
| Find your way around Outlier | Start now, step 2 | Onboarding |
| Set up the models (accounts, plans, receipts, the three model cards) | Start now, step 3 | Onboarding › 4 Account setup and subscriptions, with the doc's reimbursement and upfront-help wording |
| Ready for your first task? (8 ticks) | Start now | Onboarding › 6 Before starting your first task: the doc's eight checks, with Start now's app checks folded into check 5 |
| Get your phone ready | Start now, step 4 | Start now, step 2, now with the three apps |
| Check | its own name | renamed Quality |

## The same rule, now in one place

| Rule | Its one place | Now one line and a link on |
| --- | --- | --- |
| Record from the home screen to the last reply | Record the conversation | Common errors 3, the checklist, the task walkthrough |
| Reset the agent before every run | Troubleshooting › Reset an agent | Record step 1, Play the user step 2, Common errors 1, the checklist, the task walkthrough |
| Muse's shareable link | Troubleshooting › Link & PDF | Record step 6, Play the user step 13, the checklist, the task walkthrough |
| Agent Gemini and Dots: no share option | Troubleshooting › Link & PDF | Record step 6, Play the user step 13, the checklist, the task walkthrough |
| Subscriptions and prices | Onboarding › Account setup | Start now step 2 |
| Do Not Disturb before recording | Record the conversation | Start now step 2, Common errors 12, the checklist |
| Send Turn 1 word for word | Play the user, step 2 | Record step 3, Common errors 5, the checklist |
| The trajectory PDF and its name | Troubleshooting › Link & PDF | Record step 6, Common errors 9, the checklist |
| File names (model_a_turn1_file1) | Record the conversation, step 8 | Common errors 6, the checklist |

Quick-Self Help answers stay complete on their own (a CB reads one answer, not a page) and link to the one place.

## Shortened

- **Common errors**: all 12 kept, each as the rule in one or two lines and a green "How to fix" with a link to its one place. The headings (and so the links to them) are unchanged.
- **Checklist** (Quality): one tick line per check, 22 in all, each with a link to its rule. The full wording stays in the guidelines, section 14.
- **The task, step by step**: each screen is "You'll see", then short numbered "Do this" steps, then links. The artifacts note is in Scenario Details and Attachments. 13 steps (CA and AU) and 12 (UK), as before.
- **Record the conversation**: step 3 (Turn 1) and step 4 (carry on) are shorter; step 6 shows the three link fields at a glance and links to Link & PDF.
- **Play the user**: the callouts in steps 2 and 13 are one line each, with links.
- **Start now**: four steps instead of six (the webinar, your phone, a whole task on video, your first task).
- **What's new**: the five latest updates show; the older ones fold under "Older updates" (nothing deleted).

## Removed

| What | Why | Where its content is |
| --- | --- | --- |
| content/source/start.md and onboarding.md | old reference copies the hub never showed | already in Start now and Videos |
| content/source/platform.md and troubleshooting.md | split into the new pages | see "Merged" above |
| Get help's "Which one?" table and its Quick-Self Help card | the FAQ moved to Troubleshooting; the spec asks for Help without FAQ and Troubleshooting | see "Merged" above |
| The "No share option in Muse" fallback | the spec: Muse's link "should always be provided" | Link & PDF, Quick-Self Help: if Muse won't make the page, ask a QM before you submit |
| Start now's "I opened the launch thread" tick | the launch thread has no link yet | the Help page still lists it as "not published yet" |
| Record step 3's do and don't lists | repeated Play the user step 2 and Common errors 5 | Play the user step 2 |

## Rule and wording changes

- **Agent Gemini's Conversation Link: "No share option in Gemini (New)"**, the wording used in accepted tasks, instead of N/A: on Link & PDF (with a Copy button), Record, Play the user, the task walkthrough, the checklist, Quick-Self Help, and the Full guidelines (sections 1, 2, 3, 12, 13 and 14, with a dated note in section 2 saying it used to be N/A). The 14 Dec What's new entry has a note too.
- **Muse's link is always provided**: make its shareable page every time; if it fails, ask a QM before you submit.
- **Dots** stays N/A.
- **Required artifacts**, word for word: "Some tasks come with required artifacts. If they are seeded in the task, you must use the seeded ones. If they are not seeded, you need to create them: you can make them yourself, with the help of AI, or search for them online. In every case, pay close attention to any PII." On: the task walkthrough (Scenario Details and Attachments, both tracks), Play the user step 1, Troubleshooting (Quick-Self Help page, "Good to know") and Quick-Self Help (two new answers, and the required-artifacts answer).
- **Reimbursement**, from the doc: paid two weeks after you start your first task; upfront subscription help may be available.
- **No em dashes** anywhere in the hub's text (a test checks it).
- **Links in the guidelines** now point to the new pages (Reset an agent, Link & PDF, Videos).

## New

- **Onboarding**: an overview and six pages; a trail with a bee that flies to your step; pages you've read are ticked; the War Room page shows who's on shift now; the Q&A opens one question at a time; the last page's eight checks light up "Welcome to Beekeeper!" when all are ticked.
- **Troubleshooting pages**: Can't open Gemini (four checks, the sidebar picture and the short video, the survey), Reset an agent (where to do it, a tab per agent, then what to check on camera), Link & PDF (the three link fields typing themselves in, Muse's five steps with the prompt and screenshot, the PDF prompt).
- **Home**: the Hive Tool button (opens in a new tab) and the Onboarding card with a bee hopping along its six steps.
- **Quick-Self Help**: 16 new answers (the doc's Q&A, the War Room and OC channels, pausing, warnings and blockers, phone time, the artifacts note, how to open Quick-Self Help), 35 answers updated, and links moved to the new pages (85 answers). 409 answers in all.
- **What's new**: an 18 Dec entry for CBs explaining the new hub and the rule updates.

## Old addresses still work

Old links, bookmarks and the support sheet's answers open the new place: #platform → Onboarding; #troubleshooting/resetting-an-agent → Reset an agent; …/sharing-your-chats-as-a-pdf → Link & PDF › PDF; …/muse-get-a-shareable-link → Link & PDF › Muse; …/agent-gemini-and-dots-no-share-option → Link & PDF › the link field; …/can-39-t-see-or-open-agent-gemini → Can't open Gemini; …/still-stuck → Get help; #start/j-models → Account setup; #start/j-tools → Onboarding; #help/which-one → Quick-Self Help. The address bar shows the new address.

## From the team's pull request #7

Merged on 18 Dec: pull request #7 (troubleshooting-section-and-play-the-user) and the team's Platform page update on main, inside the hub's structure and colours.

| What | Now |
| --- | --- |
| Play the user | One page. "What every task gives you" shows the task as a race (Turn 1, the next steps, the goal, the turn count, then what only some tasks add), then a chat game: 7 levels over 9 turns. The way on to Record opens once the game is won, or with "Skip the game". Links to the old steps 2 to 13 open the game. |
| Link & PDF | A flow chart of the decisions, agent by agent, in the hub's model colours; the 1:1 rule; 3 Common questions; a table of Muse's published page against a PDF it offers. |
| Can't open Gemini | 12 things to try, in order, each tagged Any phone, Android or Last resort, with tick boxes and Untick all. |
| Quick-Self Help | "Try one" examples under the box: Gemini share link, PDF cut off, Turn 1 typo, Muse link. |
| Onboarding | The doc's own dashboard screenshot (the name, email and avatar blurred) and the OC channel screenshot. |
| Reset an agent | The same three screenshots, as smaller JPG files. |

- **Kept from the hub**: the navigation. Troubleshooting stays one open section with Quick-Self Help first; the pull request's separate FAQ page and per-issue pages are not used, and their addresses open the hub's pages (#faq opens Quick-Self Help). The theme too: the pull request's own blue and violet are now the hub's amber and blue.
- **Changed to match the rules**: the flow chart's Agent Gemini line said N/A; it now says to write "No share option in Gemini (New)". Its Muse line ended at the link; Muse now goes on to the PDF like the others.
- **Also in the task guide**: The task, step by step ends its "Run the conversations" step with the same flow chart (with All steps and One at a time): three columns on the CA and AU track, Agent Gemini and Muse only on the UK track.
- **Taken from the pull request**: Muse's prompt is now "turn this full chat into a shareable page without changing anything" (it said "a shareable link"), and "If it doesn't make the page, send it again until it does".

## The Video splitter

Added on 22 Dec: a page in the Task menu that turns a recording too big to upload into parts that fit, with the file names the task asks for. Made for the hub, in its own colours.

| What | Now |
| --- | --- |
| The way through | Choose the recording. If it already fits, the page says so and stops there. If not, it is split at once: say which model it is, save the parts, upload them in order. The file names follow the model. |
| The upload limit | 500 MB, 1 GB, 2 GB or 5 GB, starting on 1 GB. Another choice splits the recording again at once, and the browser remembers it. |
| Same quality (first) | Each part is the recording's own bytes behind a small new header, so it takes seconds, in any browser, and uses no extra space until a part is saved. A 1.7 GB test recording was ready in about a second. |
| Smaller file | At most 1080 pixels on the short side and 30 pictures a second. The sound is copied as it is. It needs Chrome or Edge on a computer; other browsers are told so. |
| The check | Before the parts are offered, the page reads them back: every picture once, the times add up, the first and last picture of each part unchanged. |

- **Cut by size, not by time**: size is what stops an upload. A test recording that is quiet first and busy later comes out as 872 MB and 854 MB; cut into two halves of equal length it would be 14 MB and 1.71 GB.
- **The model is asked, never assumed**, because the file names depend on it.
- **Every sound track stays** (iPhone recordings can have two), and there is **no library**, no change to the lock file and none to the deploy workflow.
- **Also there**: one part more or fewer (never fewer than fit), playing a part before saving it, saving every part to a folder, and the next model's recording in one press.
- **The smaller copy**: a fast recording is thinned out evenly to 30 pictures a second, a slow one keeps every picture it has. It is offered only when it saves more than a quarter.
- **Easy to find**: a button on Home after Hive Tool, a link in the top bar and in the phone's menu, and a New window that opens on Home once per person (until 28 Feb 2027). Closed, a bee flies from it to the button. The window is reusable: `content/site.json` → `announce`.
- **Linked from**: Record the conversation (the last step), the Screen Recording field in both walkthroughs, Quick-Self Help ("My recording is too big to upload. How do I split it?") and What's new.
- **Quick-Self Help's search**: a sentence ending in "split" no longer counts as "split recording", so that search finds the right answer first.

## Phase 3: private usage counts and feedback

Built and tested, and **on**. It goes through the team's Google Form (content/site.json → analytics: its public formResponse address and its one field), which only carries the hub's JSON into the private tracker sheet. There, the sheet's submit trigger (onHubFormSubmit) checks it and writes the rows.

- **What it counts**: pages and sections opened, menus opened, how Quick-Self Help is opened (header button, home button, Ctrl+F, the ? key, the phone tab), what is typed in it once the typing pauses, the answers opened, and feedback (Send feedback with a 1 to 5 rating, and "Was this page helpful?", shown only once it's on).
- **What it never sends**: accounts, IDs, usernames, cookies, stored IDs, the browser, the time on the CB's clock; requests go without credentials or referrer. Searches are cut to 80 characters and feedback to 1,000; emails, links, @handles, IDs and long numbers are masked, in the hub and again in the sheet's script; no cell can become a formula. Free text can still contain personal details a CB types, such as a name.
- **Never in the way**: usage counts go in small bounded batches in the background, kept while offline, and none from browsers set to Do Not Track or Global Privacy Control. Send feedback goes at once from the hub's own form and says "sent", or says plainly that nothing was sent and keeps the words. The Claude version sends no usage counts; its Send feedback says so if Claude's sandbox blocks it.
- **The sheet**: support/hub-collector.gs makes a Summary (most opened pages and sections, top searches, searches with no results, answers opened, ratings per page), Events and Feedback. The form tab (Hub intake) and its submit trigger are already installed; setup in support/README.md.
- **No admin page**: a password inside a public page can't really protect anything, so the sheet, behind Google's sharing, is the admin view.

## Open points

- **A screenshot of Agent Gemini with no share option** is still wanted for Link & PDF (decision 6). Until then the page shows the link field itself, drawn.
- **Hive Tool** (a separate app) still says N/A for Agent Gemini's link; it needs the same update.
- **The doc says "3 tracked time clocks" but lists four**: the hub shows all four, without the number. The doc's "Where do I pause the task?" explains how pausing works, not where, so the hub asks "How does pausing a task work?".
- **The launch thread** still has no link.
- **The real upload limit** is not in any guideline or other source. So the CB can choose 500 MB, 1 GB, 2 GB or 5 GB, and it starts on 1 GB, a careful starting point. Once the QM team confirms the number, set it as `usual` in `src/splitter.js` and change "keep 1 GB" in Quick-Self Help and What's new.
- **The Video splitter on real phones and in Safari and Firefox** has not been tried yet: it was tested in Chromium, with phone-style recordings and public iPhone samples.
- **The team site still serves the doc's original dashboard screenshot** (media/platform/dashboard.png, from the Platform page update), with a QM's full name and work email. Merging this branch removes it from the site; it stays in the repository's history unless its owner removes it.

## Checked

30 build tests (links, sections, the doc's names and order, moved addresses, the new wording, the artifacts note, no em dashes, the merged pieces in the hub's palette, the flow chart in the task guide, the one-way feedback config, the New window's words, page and last day, no private addresses), 217 browser checks (every page on a computer and a phone, the menus, the phone sheet, Onboarding, the Troubleshooting pages and the flow chart, the task guide's flow chart, the Play the user game, the Video splitter with every file it saves and each upload limit, the New window on Home, Quick-Self Help and Ctrl+F, old addresses, usage counts and Send feedback sent, offline, failing and in the Claude version, with every request to Google answered by the tests), 12 tests of the Video splitter's engine (every picture and sound of two small recordings, compared with what another program finds in them), and 28 checks for the support and usage-count scripts (the form transport, onHubFormSubmit and enableHubIntake included).

At real size, by hand: a 5.7 GB recording at 500 MB, 2 GB and 5 GB (12, 3 and 2 parts, each under its limit; the parts saved at 2 GB and 5 GB hold all 12,000 pictures and all the sound, unchanged and in order), and a 9 GB one at 5 GB: two parts of 4.5 GB, every picture and sound identical to the original's, and both play to their end. The smaller copy, on six phone-style recordings (a chat that mostly stands still, and 24 to 120 pictures a second): fast ones thinned out evenly, slow ones whole, the sound identical, the words sharp.
