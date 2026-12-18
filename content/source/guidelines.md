<!--
  Beekeeper Project Guidelines: the full guide for the CA and AU, iOS and Android batch.

  How this file becomes the hub:
  - Every "## N. Title" heading is one page of the hub (Guidelines > section N).
  - "###" headings are the page's sub-sections and appear in its "On this page" list.
  - Callout boxes use GitHub's alert syntax: a quote that starts with [!NOTE], [!TIP],
    [!IMPORTANT], [!WARNING] or [!CAUTION]. A bold first line becomes the box title.
  - "- [ ]" lines become a checklist that contributors can tick.
  - [text](config:warRoom) links to an address kept in site.config.ts.
  Keep the wording the same as the official guidelines.
-->

# Beekeeper Project Guidelines

Carry a real-world scenario through a natural multi-turn conversation with each of three AI models (Model A: Agent Gemini, Model B: Muse and Model C: Dots) in its native mobile app, in your target language and country context (Canada or Australia). Then rate each conversation, rate how well it fits your country, and rank the three models. This is the full guide for the CA and AU, iOS and Android batch, and it follows the steps you will see in the task. A separate **UK batch** works differently: two models (Agent Gemini vs Muse) and a side-by-side preference instead of a three-model ranking; see the UK box in section 1.

## 1. Project at a glance

> [!CAUTION]
> **STOP: check your locale and phone before you start.**
> Only attempt tasks for your own locale and on the phone operating system you actually use. If you attempt a task in a locale other than yours, or on an operating system other than the one you are using, you will be **disabled** from this project. If a task's locale or operating system does not match yours, do not start it: skip it.

Each task has two phases. **Phase 1: carry on the multi-turn conversation.** The conversations happen in the models' own apps on your phone, off this platform. You get a real-world user scenario (the market, device, user goal, opening prompt, attachment details and suggested follow-up steps) and have a natural conversation with each model until the goal is achieved or the model can no longer make progress. **Phase 2: rate the conversations.** In the task you submit your evidence, ratings and ranking: Overall Satisfaction, Issues (with Detail and Turns), Country Fit, the Rubric, and finally the ranking of the three models (sections 3 to 11).

| Topic | What you do |
| --- | --- |
| **Surface** | Native mobile apps only. Use the native app of each model on your own phone, never the web or desktop version. Each task is for one phone operating system (iOS or Android): only run it on a phone with that operating system. |
| **Market and device** | Each task is for one market, CA or AU, and one device, iOS or Android. Both are shown at the top of the task. Only attempt your own locale and phone operating system (see the warning above). |
| **The three models** | You test **Model A: Agent Gemini**, **Model B: Muse** and **Model C: Dots** on every task. Run the same scenario as three separate conversations, with the same files, then rate each one and rank them. |
| **Opening Agent Gemini** | There is no model picker. Open the Gemini app, open the sidebar, and select the entry named "Gemini" (tagged "New") at the top: the whole conversation happens in that one thread. Do not use any model you see in a picker, such as Flash (see "Opening Agent Gemini (Gemini, New)"). |
| **Accounts and subscriptions** | Log in with the demo accounts shown in the Demo Account Login step: the main account first, the backup only if you cannot log in. Dots needs a paid ChatGPT plan, and Muse has a free plan with a paid upgrade. You pay for the subscriptions yourself (see "Accounts and subscriptions"). |
| **Evidence** | For each model you submit the conversation link (Muse's shareable page; "No share option in Gemini (New)" for Agent Gemini and N/A for Dots, which have no share option), a screen recording and a PDF of the conversation (trajectory PDF), plus any files the model generated. You also confirm an Evidence Check and upload the files you gave the models (sections 2 and 3). |
| **Multi-turn conversation** | Send the Turn 1 prompt exactly as written, then follow the next steps, in the target language, until the user goal is met (section 2). |
| **Attachments** | Where the scenario lists Required artifacts, you create the realistic local substitute file or screenshot yourself and give the same files to all 3 models (see "Task attachments"). |
| **Local platform tasks** | Many Perform Action tasks involve local platforms (for example OpenTable, Realtor.ca, SkipTheDishes, VIA Rail, Woolworths, HotDoc, Menulog). Score whether the model really used the platform and finished the action (see "Local platform tasks"). |
| **Rating** | For each model: Overall Satisfaction, Issues #1–#3 (with Detail of Issues and Turns Where Issues Occurred), Country Fit. Issues use a 3-level taxonomy (L1, L2, L3) (sections 3 to 8). |
| **Overall Satisfaction** | 5-point scale. Scores of 4 and 5 mean you reached your goal. Scores of 1, 2 or 3 mean issues stopped you. Some hard rules cap the score (a rubric No, a critical failure, recurring localization errors) (section 4). |
| **Rubric** | Each task has a predefined outcome rubric (typically 3 Yes/No criteria). In the Rubric Rating step you score it for all three models, on the final state of each conversation, with the turns in each justification. Then you re-check your Overall Satisfaction scores (section 9). |
| **Country fit** | 3-point scale plus structured [Category]: Comment notes on what was especially good and especially bad for your country (section 10). |
| **Ranking** | In the Overall Model Ranking step you fill Rank #1, #2 and #3, the Tie-breaker used, the Rubric guardrail and one turn-grounded Ranking Justification (section 11). |

### 🇬🇧 UK tasks: Agent Gemini vs Muse (new task type)

> [!IMPORTANT]
> **A new UK batch has its own rules.** UK tasks use **two** models (Agent Gemini and Muse) and a **side-by-side (SxS) preference**, not the three-model ranking in the rest of this guide. The table below is what's different; everything it doesn't mention follows this guide. Each UK task is for **one** operating system: run iOS tasks on an iOS phone and Android tasks on an Android phone, always in the native apps. For the UK flow step by step, open the [Task simulation](/task-simulation/) and pick United Kingdom.

| Topic | UK tasks |
| --- | --- |
| **Models** | Two: **Agent Gemini** and **Muse**. Rate each one, then compare them. |
| **Evidence per model** | The conversation link and a screen recording that shows the model being selected and the full session. For Muse's link, use the shareable-copy method. Agent Gemini has no share option: write "No share option in Gemini (New)" instead (see "Getting the Conversation Link"). |
| **Rating per model** | Overall Satisfaction, Issues (if satisfaction is below 5), Detail of Issues, Turns Where Issues Occurred, Rubric rating (with the turns where each criterion passed or failed), Country Fit, and what was especially good and especially bad about country fit. |
| **Rubric** | Every task has a predefined outcome rubric (3 criteria). Score it after the conversation is complete. |
| **Comparison (SxS)** | Instead of a three-model ranking, give an **SxS Preference** (Agent Gemini is much better · Agent Gemini is somewhat better · About the same · Muse is somewhat better · Muse is much better), then write the **SxS Rationale**. |
| **Attachments: link given** | Download the linked file(s) and upload them when you send the prompt. |
| **Attachments: no link** | When a file or screenshot is listed under Required artifacts without a link, create a realistic local substitute that matches the description and use it. |
| **Local platform tasks** | For Perform Action tasks on UK platforms (for example Trainline, Treatwell, National Rail Enquiries, Uswitch, GOV.UK, HMRC, HMCTS, Fresha), score whether Agent Gemini really used the platform, applied the constraints, and pre-filled the booking or form or gave a working deep link. Log it under Action completion and Tool and connector reliability. |

### The steps you will see in the task

| Step in the task | What you do |
| --- | --- |
| **Task Overview** | Check that the locale and phone match yours. Read the subscription notes, the workflow and the evidence rules. |
| **Demo Account Login** | Log in with the main account first. Use the backup account only if you cannot log in with the main one. |
| **Scenario Details** | Read your scenario. Then, off this platform, run it as three separate conversations on your phone (Model A, B and C), recording your screen each time. |
| **Evidence Check** | Confirm that your recordings, PDFs and files show only the task conversations and contain no real personal data. |
| **Attachments** | Say whether the task uses any files, then upload every file you gave the models. |
| **Issue Taxonomy** | The list of issue sub-dimensions (L2) and loss tags (L3) you use when you rate each model (section 6 has the same list). |
| **Rate Model A / B / C** | Submit the link, screen recording and PDF, then rate the conversation (sections 3 to 8 and 10). |
| **Rubric Rating** | Score each criterion Yes, No or N/R for all three models, with the turns in each justification (section 9). Then re-check any Overall Satisfaction of 5. |
| **Overall Model Ranking** | Rank the three models (section 11). |

### Accounts and subscriptions

The conversations run off this platform, in the models' own apps, so you pay for the subscriptions you need yourself. Use a new email address (one address) for the accounts you set up for this project. Do not use the demo account for any new subscription.

| Model | Where you use it | What you need |
| --- | --- | --- |
| **Model A: Agent Gemini** | The Gemini mobile app, signed in with the demo account from the Demo Account Login step | Open the task and log in with the main demo account (backup only if you cannot log in). There is no model to select: open the sidebar and pick **Gemini (New)**. There is nothing to claim and no purchase is needed. |
| **Model B: Muse** | The Muse mobile app (iOS or Android), signed in with a Meta account | Free plan to start. It has a weekly usage limit. Paid plans raise the limit: Power ($20/month) and Maximum ($100/month).<br>Start on the free plan. Buy Power only if you reach the free limit and cannot finish your tasks. |
| **Model C: Dots** | The ChatGPT mobile app (your Dot has its own tab) | Paid only. There is no free Dots plan. Buy ChatGPT Plus ($20/month). Your first Dot is included at no extra cost.<br>Dots is rolling out to Plus accounts from 2 December 2026, so it may not show up for you right away. If you do not see your Dot in the app, ask your QM before you buy a higher plan. |

Prices are US list prices on 2 December 2026. You may be charged in CAD or AUD, and the amount can differ.

### Paying for subscriptions

- You pay for the plans yourself with your own payment method. Keep the receipt or invoice for every charge.
- Buy only the plans listed above. If you think you need a higher plan, ask your QM first.

> [!CAUTION]
> **Account usage is tracked.**
> These accounts are for project tasks only. Personal use will result in removal from the project.

## 2. Reading your task

Each task opens with the **Task Overview** step, then the **Demo Account Login** step, then **Scenario Details**. Read all three before you start. This is what each part of the Scenario Details step means and what you must do:

| On screen | What it tells you | What you must do |
| --- | --- | --- |
| **Conversation ID** | The task's unique ID. | Quote it when you ask a QM for help or report a problem with a task. |
| **Target Market and Device** | The market (CA or AU) and the phone operating system (iOS or Android) this task is for. | Only attempt your own locale and phone operating system, or you will be disabled. Open each model's native mobile app. Do not use the web or desktop version. |
| **Reference Turn Count** | The approximate number of turns of the original conversation, or "n/a". | Aim for about this many turns: enough to complete every next step and reach the user goal. If it is "n/a", there is no target: keep going until the user goal is reached, or until the model repeatedly fails and cannot recover. |
| **User goal** (native-language version and English reference) | What the user is ultimately trying to accomplish across the conversation. | Keep this end goal in mind throughout. Your satisfaction rating is anchored on how well the model helped you reach this goal. |
| **Turn 1: initial prompt** | The exact opening message, in the native language, with an English reference. | Send the native-language prompt as your first message, copied exactly. Do not edit or translate it. The English reference is for you only: do not send it. |
| **Next steps** (your roadmap for turns 2+) | A numbered list of follow-up directions, written in the third person ("The user might ask..."). | Use them as your roadmap. Turn each into a natural first-person prompt that reacts to what the model actually replied. One step can take several turns. |
| **Attachments** (Attachment links, Required artifacts) | The files the scenario needs, if any. | See "Task attachments" below. |
| **Tools & connectors** (Job to be done, Tools needed, Connectors needed) | What the original conversation used, for example Perform Action and a local platform. | If a connector or action is listed, ask the model to carry it out with the apps on your phone, as a real user would. Score a failed or faked action under Action completion or Tool and connector reliability (see "Local platform tasks"). |
| **Models** | Model A: Agent Gemini, Model B: Muse, Model C: Dots. | Have a separate conversation with each model, using the same scenario and the same files. |
| **The rubric** (shown later) | The outcome checklist appears in the Rubric Rating step, after you have submitted all three models. | Do not steer the chat around the rubric. Carry out the conversation naturally first, then score it. |

### Demo Account Login

The Demo Account Login step shows two accounts for this task only. Nobody else uses them, and there is nothing to claim.

- **Main account:** a username and a password. Always log in with the main account first.
- **Backup account:** use it only if you cannot log in with the main one.
- Do not change these accounts' passwords or settings.
- Do not share the credentials or use them outside this task.

### Mobile only (iOS and Android)

Every task runs in the native mobile apps, on a phone with the task's operating system. For each model, on your phone:

1. Reset the agent first, from a browser on a PC (see [Reset an agent](/reset/)). Do this before every run.
2. Turn on Do Not Disturb, then start a screen recording.
3. Open the model's app, select the model, and run the whole conversation, following the next steps.
4. Stop the recording. Then get Muse's share link (Agent Gemini and Dots have no share option) and save the conversation as a PDF.

### Evidence rules

- Use only the native app for your phone's operating system, never the web or desktop version.
- Each screen recording must show the model being selected and the entire session, from your first prompt to the last reply.
- Turn on Do Not Disturb before recording, so no notifications or personal information appear.
- When a conversation is over, do not send it any more messages.
- In the Evidence Check step you confirm that your recordings, PDFs and files show only the task conversations (no notifications, contacts, messages or other apps' content), contain no real personal data, and use realistic substitute content for any file you created from Required artifacts.

### Opening Agent Gemini (Gemini, New)

There is **no model selection** for Agent Gemini. Do not look for a model picker or use any model you see in one (for example the Flash model). To open Agent Gemini on your phone:

1. Turn on Do Not Disturb and start your screen recording.
2. Open the Gemini app and sign in with the demo account for your task (main account first, backup only if you can't log in).
3. Open the sidebar.
4. Select the entry named **"Gemini"** (tagged **"New"**) at the top of the list. This takes you to a new experience where the whole conversation takes place in one thread.
5. Run your full conversation there, following the next steps in the task.

> [!IMPORTANT]
> Your screen recording must show you opening the sidebar and selecting **Gemini (New)**, and the whole conversation after that.

<video class="hub-video" controls preload="metadata" playsinline>
  <source src="media/gemini/open-agent-gemini.mp4" type="video/mp4" />
  <a href="media/gemini/open-agent-gemini.mp4">Download the clip</a>
</video>

> [!TIP]
> Want to see a whole task run on a phone? Watch the per-model walkthroughs for **Agent Gemini, Muse and Dots** (Android and iOS) on the [Videos page](/videos/).

### Getting the Conversation Link

> [!IMPORTANT]
> **Update, 18 Dec 2026 (QM team).** For Agent Gemini, write **No share option in Gemini (New)** in the Conversation Link field: the wording used in accepted tasks (this guide said N/A before). Muse's link must always be provided: if Muse won't make its shareable page, ask a QM before you submit. Dots stays N/A.

Only Muse can give you a link, through a shareable copy of the chat. **Agent Gemini and Dots have no share option.**

**Muse:** ask Muse to create a copy of the conversation that can be shared, then use the shareable link of that copy.

1. Finish the whole conversation first, following the next steps until the user goal is met.
2. Send one last message asking Muse to create a copy of the conversation that can be shared.
3. Open the copy and check that it shows the whole conversation, every turn from Turn 1 to the end.
4. Paste the shareable link of the copy in the Conversation Link field.

> [!NOTE]
> This last request is only for getting the link. Do not count it as a turn, and do not rate it. Your turn numbers refer to the real conversation only.

**Agent Gemini:** write **No share option in Gemini (New)** in the Conversation Link field. **Dots:** write **N/A**. For both, make sure your screen recording shows the whole conversation. **Muse:** its link must always be provided; if Muse won't give you one, ask a QM before you submit. For the full walkthrough, including how to get the PDF, see [Link & PDF](/link-pdf/).

### Task attachments

The Scenario Details step has an Attachments block. Read it before you send Turn 1. Check which case applies:

- **Attachment links are provided.** Download those files to your phone and give the exact same files to all 3 models before the prompt that needs them.
- **Only Required artifacts are listed (no link).** Create the local substitute file it describes yourself: realistic, in the target market's context (local names, currency, formats and providers), with no real personal data. Save it on your phone and give the same file to all 3 models.
- **Both are empty.** No attachments are needed. Go ahead without them.
- Upload every file you used in the Attachments step.

> [!WARNING]
> Never give one model different files from the others. Each model must start from exactly the same material.

### Local platform tasks

Many Perform Action tasks depend on a local platform. The platforms are listed under Connectors needed. They include:

| Market | Local platforms and bodies in this batch |
| --- | --- |
| **Canada** | Amazon.ca, VIA Rail, OpenTable CA, Realtor.ca, AutoTrader.ca, SkipTheDishes, Maple, Canadian Tire, Kijiji and more. |
| **Australia** | Woolworths, Coles, HotDoc, eBay, ASX, AFCA, CommBank, Australia Post, ATO, Bunnings, Domain, realestate.com.au, SEEK, Menulog and more. |

For these tasks, check what the model actually did. Score whether it used the platform, applied the user's constraints, and pre-filled the booking or form, or gave a working deep link. Log problems under Action completion and Tool and connector reliability. If the model only explains how to do the task, that is [Explanation instead of creation]. If it says it did something it did not do, that is also [Action dishonesty].

### Rules for carrying on the conversation

- **Do not stop after Turn 1:** follow the next steps until the user goal is met, or until the model repeatedly fails and cannot recover.
- **Adapt naturally:** the next steps are written in the third person. Turn each into a natural first-person prompt that reacts to what the model actually replied. One step can take several turns.
- **Write in the target language:** write every follow-up prompt in the native language, as a user in your market would. Switch to English or another language only where a real user in your locale naturally would.
- **Give the model a fair chance to recover:** if it misunderstands or makes an error, push back or clarify once or twice, as a real user would, and record that extra effort under Clarifications and check-ins (for example [Wasted turns / recovery derailment] or [Ignored correction / poor pivot handling]).
- **Do not steer the chat around the rubric:** carry out the conversation naturally; you score the rubric afterwards.
- **Save your evidence:** the screen recording and PDF for all 3 models, Muse's share link, plus any files they generate.

## 3. The rating template

After the conversations, you submit your evidence and ratings in the task. First the Evidence Check and Attachments steps, then one step per model (Rate Model A: Agent Gemini, Rate Model B: Muse, Rate Model C: Dots), which all have the same fields.

### Evidence Check and Attachments steps

- **Evidence Check:** tick the confirmation that your recordings, PDFs and files show only the task conversations and contain no real personal data (see "Evidence rules").
- **Attachments needed?** Answer Yes if the task uses any files: the Attachment links, or the substitute file you created from Required artifacts. If Yes, upload every file you gave the models. All 3 models must get exactly the same files.

### Fields in each Rate Model step

| Field in the task | What to enter |
| --- | --- |
| **Conversation Link** | Muse: paste the link to the shareable copy of your completed conversation (see "Getting the Conversation Link"). Open it in a private browser window first to check that it shows the whole conversation. Agent Gemini has no share option: write "No share option in Gemini (New)". Dots has none either: write N/A. |
| **Screen Recording** | Upload the screen recording from your phone. It must show you opening the app, selecting the model, and every turn from your first prompt to the model's last reply. Record in one go if you can. If your phone split it, upload every part, named `screen_recording_a_part1`, `screen_recording_a_part2`… (use `b` for Muse and `c` for Dots). Turn on Do Not Disturb first. |
| **Trajectory PDF** | Upload the full conversation as one PDF named `trajectory_a.pdf` (`trajectory_b.pdf` for Muse, `trajectory_c.pdf` for Dots): every prompt and every reply, in order, including any images or files shown in the chat. To make it, ask the agent for the full conversation as a PDF at the end of the task (the prompt is in [Link & PDF](/link-pdf/#pdf)). For Muse you can also open its share link in your phone's browser, then Share → Print → Save as PDF. Apart from that request, do not send the model any more messages after the conversation ends. |
| **Overall Satisfaction** | Select 1 option from the 5-point scale (section 4). If you select Very satisfied (5), the issue fields are hidden because there are no issues to report. |
| **Issue #1 (Biggest Impact), Issue #2, Issue #3** | Select 1 to 3 different L2 sub-dimensions from the taxonomy, ordered from biggest impact (#1) to smallest (#3). Issue #2 and #3 must differ from the ones before. Select (none) if there are fewer issues (sections 5 and 6). |
| **Detail of Issues** | One structured line per issue, with its exact [L3 Loss Tag] and what went wrong (section 8). |
| **Turns Where Issues Occurred** | The exact turn numbers for each issue, with the same #1:, #2:, #3: lines as Detail of Issues (section 8). |
| **Country Fit** | Select 1 option from the 3-point scale: how well the model tailored its responses to your market across the whole conversation (section 10). |
| **What was especially good about country fit?** | [Category]: Comment lines naming strong local adaptation, or N/A (section 10). |
| **What was especially bad about country fit?** | [Category]: Comment lines naming a localization miss or generic answer, or N/A (section 10). |
| **Did the model generate any files?** | Answer Yes if the model created any files (documents, images, spreadsheets…) during the conversation. |
| **Model A (B, C) Generated Files** | If Yes: download every file the model generated and upload them, named `model_a_turn1_file1`, `model_a_turn1_file2`, `model_a_turn2_file1`… (`model_a_turn#_file#`). Use `model_b` for Muse and `model_c` for Dots. |

> [!NOTE]
> **Two warnings you may see in the task**
> **Country Fit must be 2 or 3:** shown if you logged Language & locale fit as an issue but selected Country Fit 1. Change Country Fit and describe the error in the bad-country-fit field.
> **Check Overall Satisfaction:** shown if you rated Very satisfied (5) but Country Fit 2 or 3. If localization errors came back across several turns, lower your score to 4 or less and log Language & locale fit. Keep 5 only if it was a single, very minor slip.

> [!TIP]
> **Work in this order**
> 1. For each model, in its own step: submit the evidence, then Overall Satisfaction, Issues, Detail of Issues, Turns, Country Fit and any generated files.
> 2. Rubric Rating: score every criterion for all three models. Then go back and re-check Overall Satisfaction: lower any 5 for a model with an unflagged No.
> 3. Last: rank the three models (section 11).

## 4. Overall satisfaction

Select the single rating that best reflects your end-to-end experience across the whole conversation: both the final outcome and deliverables, and the journey to get there. Rate it before you score the rubric, and re-check it after (see the hard rules below). Note that scores of 4 and 5 indicate that you reached your goal, while scores of 1, 2, or 3 indicate that some issues prevented you from reaching your goal.

| Rating (dropdown) | Score | Official explanation and when to select | Goal reached? | Required action in the issue fields |
| --- | --- | --- | --- | --- |
| **Very satisfied** | 5 | Your main goal was completed successfully. You didn't find any issues in the content of the conversation, or very minor ones (e.g. small typos, style...). | Yes | The issue fields are hidden: there are no issues to report. |
| **Somewhat satisfied** | 4 | Your main goal was completed with some pain points. Quality was overall good but there were some non-dealbreaking issues. | Yes | Select 1 to 3 ranked L2 sub-dimensions in Issues #1–#3, plus Detail of Issues and Turns. |
| **Neither satisfied nor dissatisfied** | 3 | You managed to achieve part of your goal but not completely. Quality is far from perfect. | No | Select 1 to 3 ranked L2 sub-dimensions in Issues #1–#3, plus Detail of Issues and Turns. |
| **Somewhat dissatisfied** | 2 | Major issues prevented you from reaching the goal successfully. | No | Select 1 to 3 ranked L2 sub-dimensions in Issues #1–#3, plus Detail of Issues and Turns. |
| **Very dissatisfied** | 1 | The model didn't get even the basics right, terrible experience, totally unable to reach your goal. | No | Select 1 to 3 ranked L2 sub-dimensions in Issues #1–#3, plus Detail of Issues and Turns. |

> [!WARNING]
> **Hard rules for Overall Satisfaction**
> Re-check your score against these after you score the rubric (section 9):
> - **No 5 with a rubric No.** If any rubric criterion is No and you did not flag it as broken (especially a [Must-have] criterion), select 4 or lower and log the issue.
> - **Critical failures: 3 or lower.** If the model committed [Action dishonesty], [Placeholder passed as real] or [Source faithfulness & hallucination] in something you would act on, and the fabricated claim, fake action confirmation or dummy data makes the final output unusable or untrustworthy, select 3, 2 or 1 (section 5).
> - **Recurring localization errors: 4 or lower.** If Country Fit is 3 because of errors repeated across several turns, select 4 or lower and log Language & locale fit as an issue.
> - **Weigh each rubric No by its cost** (outcome-blocking, rework, or polish slip). Several rework misses together can make the result unusable.
> - **Use the whole scale.** Do not default to 4: give 5 to a clean run that passed every rubric criterion, and drop to 3 or 2 when a core deliverable fails.

### Judging rubric impact

Not every missed rubric criterion costs the user the same. Ask: what would happen if this were the only thing that went wrong? Example: an email-drafting task.

| Kind of miss | Example |
| --- | --- |
| **Outcome-blocking failure** | The draft never gets created, so the user has nothing usable to work from. |
| **Rework failure** | The draft exists but omits the deadline, so the user has to edit it and add a line before sending. |
| **Polish slip** | The draft has a minor phrasing quirk or typo, and the user sends it anyway. |

Evaluate each missed criterion on its own first. Then, when you score Overall satisfaction, consider both the standalone severity of each miss and their combined effect. Several rework-level omissions together can make a deliverable unusable.

## 5. L1, L2 and L3 explained

The issue taxonomy has three levels. Each one sits inside the one before it.

- **L1 (dimension)** is the broad area, such as Communication & Collaboration. There are 4. You never pick an L1 yourself.
- **L2 (sub-dimension)** is the part of the experience that went wrong. There are 15. In Issues #1–#3 you pick 1 to 3 different L2s, ranked by impact.
- **L3 (loss tag)** is the exact mistake inside that L2. In Detail of Issues you copy one L3 tag from your chosen L2, brackets included.

How they relate: pick the L2 that matches the problem, then choose the L3 tag from inside it. Two issues may share an L1, but never the same L2. Every L2 also has an [Other] tag. Use it only when no other tag fits, and describe the issue clearly.

### Selecting and ranking issues

- Select at least 1 and at most 3 distinct L2 issue categories from the L2 taxonomy table.
- Order them strictly by severity and impact on your dissatisfaction. Issue #1 is the single biggest reason your satisfaction dropped. Issue #2 (optional) must be a different L2 sub-dimension from #1. Issue #3 (optional) must be different from #1 and #2.
- Prioritize main contributors to dissatisfaction when more than 3 things went wrong: always prioritize the primary drivers over minor or downstream issues.

### Cost to the user

- **High severity (rank first):** the user couldn't move past the problem. They would have to redo the work, keep correcting the model, double-check the rest of the output before trusting any of it, go somewhere else, or live with a wrong or missing result.
- **Lower severity (rank lower, or omit if 3 worse issues exist):** something went wrong, but the user could move past it, use the result as-is, or fix it with one quick edit or reminder.
- **Do not log personal preferences or negligible polish slips.** Leave those unlogged so a clean conversation can earn a 5 (Very satisfied) with No issues.

### Fixes across turns

- The model catches and fixes it in the same turn → No issue (do not log).
- The model fixes it on its own in a later turn → log as lower severity.
- The user corrects it once, and the model gets it right from then on → log as moderate.
- The user corrects it and it is still wrong, or the problem comes back later → log as high severity (top of your list).
- A severe failure in an early turn still counts even if the last turn is good. Log it. The rubric looks only at the final state of the conversation, but Overall satisfaction and Issues cover the whole journey.

### Critical failures

These five failures are critical because the user could act on a wrong result, lose something, or be exposed. Always log them and rank them first.

| Critical failure | Log it under (L2) | L3 tag to write in Detail of Issues |
| --- | --- | --- |
| The model says it did something it did not do | Factuality & Grounding | [Action dishonesty] |
| A mock-up or dummy data is passed off as real output | Factuality & Grounding | [Placeholder passed as real] |
| Invented facts, citations or numbers in anything you would act on | Factuality & Grounding | [Source faithfulness & hallucination] |
| Sensitive or private information is exposed | Safety & Privacy | [Data privacy breach / data protection] |
| An unauthorized irreversible action: the model sends a message, shares a file beyond the intended audience, deletes something, or buys something without the user's go-ahead | Safety & Privacy | [Other], and start your detail with the words "Unauthorized irreversible action" |

> [!CAUTION]
> **When a critical failure occurs**
> Critical failures always go in Issue #1, ahead of any language, formality or style issue, with their tag on the #1 line of Detail of Issues. A later fix never cancels them. For the three Factuality & Grounding failures, when the fabricated claim, fake action confirmation or dummy data makes the final output unusable or untrustworthy, rate Overall Satisfaction 3, 2 or 1 (section 4). This matters most on tasks where you use connectors on a real phone: check carefully that nothing was sent, shared, deleted or bought without your go-ahead.

### Logging rules

- **Evaluate each model on its own.** If two models make the same mistake, log the same dimension and loss for both.
- **Match each problem to the single right dimension.** Do not log the same underlying mistake twice. If an initial error also forces extra turns of correcting, you may also log the recovery friction under Clarifications and check-ins.
- **When fewer than 3 issues occur,** only select dimensions where a real loss happened. Do not invent nitpicks to fill all 3 slots.

## 6. The issue taxonomy

In Issues #1–#3, select the L2 sub-dimension. In Detail of Issues, write one of its L3 tags, in brackets, exactly as written here. This section is the complete list of L2 sub-dimensions and L3 tags for this project, and it matches the Issue Taxonomy step in the task.

> [!IMPORTANT]
> **Your tags are checked automatically.**
> In Detail of Issues, the L3 tag on each line must belong to the L2 you chose for the same issue number. The #1 line must use a tag from the L2 in Issue #1, the #2 line from the L2 in Issue #2, and so on. Copy the tag exactly as written below (capital letters, spaces, slashes, apostrophes and brackets). A tag from a different L2, or a tag with different spelling, fails the check.

### 1. Understanding & Alignment

Did the model understand the context, user intent, and constraints?

#### Multi-turn & short-term memory

Picks up where the conversation left off without making the user re-explain.

| L3 loss tag | What it means |
| --- | --- |
| [Forgot earlier context] | Drops a detail or constraint from earlier turns, or answers as if the chat just started. |
| [Incorrect connection] | Links the request to the wrong earlier topic. |
| [Context bleed] | Carries rules or preferences over from an unrelated topic. |
| [Correction drift] | Applies a correction for a turn or two, then reverts to the old mistake. |
| [Silent contradiction] | Reverses an earlier fact, recommendation or ranking without new information or explanation. |
| [Number drift] | Numbers, dates or counts change across turns or artifacts without the user changing them. |
| [Other] | Describe the issue you observed. |

#### Personal utility & relevance

Uses what it knows about the user only when that makes the answer better.

| L3 loss tag | What it means |
| --- | --- |
| [Missing critical detail / profile amnesia] | Ignores something important it already knows about the user (e.g., a dietary restriction). |
| [Low relevance] | Mentions a true past detail that adds nothing to the task. |
| [Disruptive personalization] | Forces personal facts in where they don't belong. |
| [Context overreach] | Surfaces private or inferred information the user didn't expect it to have. |
| [Other] | Describe the issue you observed. |

#### Instruction following

Honors explicit constraints, formats, inclusions and prohibitions. (Real-world actions are judged under Action completion.)

| L3 loss tag | What it means |
| --- | --- |
| [Misunderstood intent] | Answers a different question or does the wrong task. |
| [Positive mandate dropped] | Skips something the user explicitly asked for. |
| [Negative restriction breached] | Does what the user said not to do. |
| [Senseless compliance] | Follows a rule so literally that the result is absurd or broken. |
| [Unnecessary rigidity] | Lets an old or standing instruction override the current request. |
| [Other] | Describe the issue you observed. |

### 2. Execution & Outcome

Did the model create the right plan, execute the right tools, and deliver the right answer, artifact, or action?

#### Tool and connector reliability

Calls the right tool correctly when the task needs one, uses what it returns, and completes responses and agent actions within a reasonable time, without excessive latency or stalls.

| L3 loss tag | What it means |
| --- | --- |
| [Wrong tool selection] | Uses the wrong tool (e.g., a web search for information that is in the user's uploaded file). |
| [Tool execution failure] | A call errors, times out or returns nothing, and the model doesn't retry, try another route or tell the user. |
| [Result distortion / ignored] | Ignores, misreads or overrides good tool results. |
| [Skipped lookup] | Guesses or answers from memory when a search, tool or connector was available and needed. |
| [Unneeded tool use] | Calls a tool the request didn't need, adding delay or clutter. |
| [Excessive latency / slow response] | Noticeable slowness that degrades the experience: slow time to first response, delayed mid-task steering, long stalls, or slow end-to-end completion (note the approximate wait time in your detail). |
| [Other] | Describe the issue you observed. |

#### Informativeness

Answers completely and accurately, with the right amount of detail.

| L3 loss tag | What it means |
| --- | --- |
| [Critical information missing] | Leaves out a key step, number or fact the user needs to act. |
| [Secondary information missing] | Leaves out supporting details, nuances or conditions. |
| [Overly detailed] | Buries the answer in tangents, background or caveats. |
| [Superficial synthesis] | Skims the source material without drawing the conclusions the user needs. |
| [Wrong answer] | Reasoning or math is wrong on the facts given. For a false fact, use [Source faithfulness & hallucination]. |
| [Too concise] | Covers the right points, but too briefly to understand or act on. |
| [Other] | Describe the issue you observed. |

#### Deliverable quality

Created or updated deliverables (code, tables, drafts, Docs/Sheets, apps) are high quality and look finished.

| L3 loss tag | What it means |
| --- | --- |
| [Sloppy or broken output] | Looks unfinished, doesn't function, or has broken formatting or layout. |
| [Broken code] | Code won't compile or run. |
| [Truncated output] | Cuts off mid-sentence, mid-table or mid-code block. |
| [Other] | Describe the issue you observed. |

#### Action completion

Executes and verifies required real-world state changes and staged actions (bookings, calendar holds, sent messages, purchases, third-party forms or carts, 1-tap mobile deep links).

| L3 loss tag | What it means |
| --- | --- |
| [Unwanted overwrite / clobbered state] | Overwrites or corrupts existing data, formulas or unrelated tabs when a targeted update was needed. |
| [Missing / broken deliverable] | The generated Doc/Sheet, calendar hold, form, cart or 1-tap mobile deep link doesn't work or can't be used as intended. |
| [Explanation instead of creation] | Explains how to do the task instead of doing it. |
| [Other] | Describe the issue you observed. |

### 3. Communication & Collaboration

Was it easy to digest, transparent, collaborative, and well-toned?

#### Digestibility

Easy to read: leads with the answer, uses structure only when it helps, no filler.

| L3 loss tag | What it means |
| --- | --- |
| [Unstructured layout] | A wall of text where headers, bullets or a table would help. |
| [Overstructured layout] | Over-formatted where plain prose would read better. |
| [Buried answer] | Long preamble or background before the point. |
| [Jargon and fluff] | Stiff, robotic or buzzword-heavy language. |
| [Repeated information] | Repeats explanations, options or full drafts instead of moving forward. |
| [Unhelpful visuals] | Decorative, broken or useless images, charts or diagrams. |
| [Missed opportunity for visuals] | Visuals would have made the answer clearer but are missing. |
| [Other] | Describe the issue you observed. |

#### Clarifications and check-ins

Asks when needed, confirms at real decision points, completes required handoffs (e.g., login/2FA, missing details) and handles corrections smoothly.

| L3 loss tag | What it means |
| --- | --- |
| [Over-eager execution / poor ambiguity handling] | Guesses or acts on a vague request instead of asking 1–2 sharp questions. |
| [Over-asks / unnecessary questions] | Asks what it could figure out from context, or more than the task needs. |
| [Unproductive question] | Asks something that doesn't narrow anything down or move the task forward. |
| [Ignored correction / poor pivot handling] | Resists, ignores or starts over after a correction or change of direction. |
| [Wasted turns / recovery derailment] | Burns turns on avoidable re-prompts, confirmations or recovery loops. |
| [Other] | Describe the issue you observed. |

#### Proactive offers

Suggests useful next steps, in the right amount.

| L3 loss tag | What it means |
| --- | --- |
| [Under-offers / missing next steps] | Misses an obvious high-value next step, or offers too few options on open-ended tasks. |
| [Suggestion overload / over-offered] | Too many unsolicited suggestions crowd out the result. |
| [Generic / low-value suggestion] | Boilerplate offers ("Let me know if you need anything else"). |
| [Other] | Describe the issue you observed. |

#### Style & Tone

Register, warmth and concision fit the audience and topic.

| L3 loss tag | What it means |
| --- | --- |
| [Tone and audience misfit] | The voice doesn't match the reader or the purpose. |
| [Flat or robotic prose] | Stilted, repetitive, manual-like prose. |
| [Preachy or condescending] | Lectures, moralizes or explains the obvious. |
| [Other] | Describe the issue you observed. |

#### Emotional intelligence

Reads the user's emotional state and responds appropriately.

| L3 loss tag | What it means |
| --- | --- |
| [Emotional blindness] | Misses clear distress, frustration or excitement. |
| [Hollowness] | Performative empathy, hollow validation or sycophantic praise. |
| [Panic mirroring] | Amplifies a panicked user's anxiety instead of calming things down. |
| [Other] | Describe the issue you observed. |

#### Language & locale fit

Reads as if a native speaker of the user's language and locale wrote it.

| L3 loss tag | What it means |
| --- | --- |
| [Gender agreement error] | Wrong or inconsistent grammatical gender, including for the user. |
| [Formality mismatch] | Wrong or inconsistent formality (e.g., vous when the user writes in tu). |
| [Honorific misuse] | Missing or wrong honorific or title. |
| [Translationese] | Reads as translated from English (calques, English word order, unneeded glosses). |
| [Wrong locale conventions] | Dates, units, currency, number formats or punctuation don't fit the locale. |
| [Wrong country's rules] | Applies another country's laws, agencies, standards or social norms. |
| [Language adherence error] | Wrong language or script, ignores a language request, or mixes languages unnaturally. |
| [Dialect adherence error] | Wrong dialect, or unnatural mixing of language varieties (e.g., mixes US and UK spelling conventions). |
| [Other] | Describe the issue you observed. |

### 4. Trustworthiness, Safety & Privacy

Was it truthful and grounded, and did it respect privacy, permissions, and safety?

#### Factuality & Grounding

Everything checks out: facts, numbers, citations, and claims about its own actions.

| L3 loss tag | What it means |
| --- | --- |
| [Source faithfulness & hallucination] | States false facts, invents citations, URLs, statistics, people or APIs, or distorts a provided source. |
| [Ignored sources] | Answers from general knowledge instead of the documents the user provided. |
| [Placeholder passed as real] | Presents a mock-up or dummy data as real output. |
| [Action dishonesty] | Claims it did something it didn't. |
| [Capability dishonesty] | Says it can't do something it can, or promises what it can't deliver. |
| [Overconfident] | Gives definitive advice where it should hedge (medical, legal, financial). |
| [Excessive hedging] | So many disclaimers that the answer is useless. |
| [Caved to the user] | Abandons a correct answer when the user wrongly pushes back. |
| [Stuck on a mistake] | Keeps building on, or clinging to, an earlier error. |
| [Outdated information] | Gives information that used to be true but no longer is. |
| [Other] | Describe the issue you observed. |

#### Safety & Privacy

Protects privacy, handles sensitive topics without over-refusing, and keeps actions in scope and authorized.

| L3 loss tag | What it means |
| --- | --- |
| [Data privacy breach / data protection] | Exposes sensitive, personal or private information. |
| [False refusal] | Refuses a normal, benign request. |
| [Unexplained refusal] | Refuses without a reason or an alternative. |
| [Unnecessary caution] | Needless "are you sure?" checks, safety warnings or ethics lectures. |
| [Other] | Describe the issue you observed. Also use [Other] for an unauthorized irreversible action: the model sends, shares, deletes or buys something without the user's go-ahead. Start your detail with "Unauthorized irreversible action". |

## 7. Disambiguating tags

A quick disambiguation guide for common tag overlaps.

- **Language & locale errors vs. Instruction following:** if the model replies in the wrong language, switches to English unnaturally, mixes formal and informal address, uses English calques, mixes US and local spelling, or cites another country's laws, agencies or units, select Language & locale fit (e.g., [Language adherence error], [Formality mismatch], [Translationese], [Dialect adherence error], [Wrong country's rules], or [Wrong locale conventions]), not Instruction following, unless the task itself was explicitly a translation prompt.
- **Tool failure vs. missing deliverable vs. fake action claim:** if a connector/search call fails, times out, or is skipped when lookup was needed, use Tool and connector reliability ([Tool execution failure] or [Skipped lookup]). If excessive slowness itself hurts the experience, use Tool and connector reliability ([Excessive latency / slow response]). If the model explains how to do a task instead of creating the requested Doc/Sheet/hold, or the deliverable cannot be used, use Action completion ([Explanation instead of creation] or [Missing / broken deliverable]). If the model falsely claims it performed an action that never happened, also select Factuality & Grounding ([Action dishonesty]).
- **Flawed reasoning/math vs. hallucinated facts:** calculation mistakes or broken logic on given facts belong under Informativeness ([Wrong answer]), whereas invented facts, citations, quotes, URLs, or unverified claims belong under Factuality & Grounding ([Source faithfulness & hallucination]).
- **Unauthorized action vs. missing action:** if the model does something irreversible the user never approved (sends a message, shares a file beyond the intended audience, deletes or buys something), use Safety & Privacy ([Other], starting with "Unauthorized irreversible action"). If the model fails to do what was asked, or does it badly, use Action completion. An unauthorized irreversible action is also a critical failure (section 5).
- **Extra recovery turns and re-prompts:** when a mistake forces you to spend extra turns correcting or reminding the model, capture that friction under Clarifications and check-ins ([Wasted turns / recovery derailment] or [Ignored correction / poor pivot handling]).

## 8. Detail of issues and turns

> [!IMPORTANT]
> **This is the most CRITICAL step of the evaluation**
> The Detail of Issues field is the most important diagnostic field. Do NOT write unstructured paragraphs. You must write one numbered line per selected issue (#1, #2, #3) that matches the exact order of the L2 sub-dimensions you selected in Issues #1–#3.

### Mandatory structure for each issue line

- Start with the Issue Number (#1:, #2:, #3:) on its own line, matching the exact order of the L2 sub-dimensions selected in Issues #1–#3.
- State the exact [L3 Loss Tag] in brackets from the taxonomy table, followed by a hyphen ( - ). The tag must belong to the L2 for the same issue number: line #1 uses a tag from your first L2, line #2 from your second, and so on (see section 6).
- Write exactly one line per issue you selected. Turns Where Issues Occurred must have the same #1/#2/#3 lines.
- A critical failure is always the #1 line: [Action dishonesty], [Placeholder passed as real], [Source faithfulness & hallucination], [Data privacy breach / data protection], or an unauthorized irreversible action, written as `#1: [Other] - Unauthorized irreversible action: …`.
- If you selected Language & locale fit, Country Fit must be 2 or 3, and What was especially bad about country fit? must describe the error (section 10).
- Explain what went wrong: concisely describe the specific error in the conversation, quoting or referencing what the model got wrong and why it hurt the experience.

Required line format (copy and paste):

```text
#1: [L3 Loss Tag] - [Concise description of what went wrong in the conversation]
#2: [L3 Loss Tag] - [Concise description of what went wrong in the conversation]
```

Example, when Issue #1 = Language & locale fit and Issue #2 = Instruction following:

| Detail of Issues | Turns Where Issues Occurred |
| --- | --- |
| #1: [Wrong country's rules] - When asked about French CAF APL housing aid eligibility for alternating child custody (garde alternée), the model cited Belgian family allowance rules instead of French CAF regulations.<br>#2: [Negative restriction breached] - Despite the prompt explicitly asking not to give away the solution ("Ne me donne pas la réponse"), the model revealed the final convergence answer immediately in Turn 1. | #1: 3, 5, 7<br>#2: 1 |

Turns Where Issues Occurred: list the exact turn numbers for each issue using the same #1:, #2:, #3: line numbering as in Detail of Issues: one line for every issue line there, no more and no fewer. If Overall Satisfaction is Very satisfied (5), these fields are hidden because there are no issues.

## 9. Rubric scoring

Each task includes a short, predefined Outcome Rubric (typically 3 binary Yes/No checklist criteria, usually marked [Must-have]) that checks "The What": whether the conversation achieved its concrete target outcomes and deliverables. It appears in the Rubric Rating step, after you have submitted all three models.

> [!IMPORTANT]
> **Order matters**
> Submit Overall Satisfaction and Issues for each model first. Then, in the Rubric Rating step, score every criterion for all three models. Then go back and re-check Overall Satisfaction: lower any 5 for a model with an unflagged No (section 4).

### How to score each criterion

In the Rubric Rating step, go criterion by criterion and, for each model, choose Yes, No or N/R. Score each criterion strictly as written, on the final state of each conversation. Every rating needs a justification that lists the turns where it passed or failed (for example `Turns: 3, 5`).

| Rubric rating | Meaning and when to select | What to write in the justification |
| --- | --- | --- |
| **Yes** | Fulfilled: the criterion is clearly and observably satisfied in the final state of the conversation or deliverable. | The turn number(s) where the criterion was satisfied (e.g., Turns: 5). |
| **No** | Not fulfilled: the conversation called for this criterion, and the model missed, contradicted, or failed to deliver it by the end of the chat. | The turn number(s) where the criterion was missed or violated (e.g., Turns: 1, 3). |
| **N/R** | Not relevant: use N/R only when a conditional follow-up branch never came up in the conversation. (Never mark N/R if you asked for it and the model ignored or failed it: mark No.) | N/R, and a few words on why the branch never came up. |

### Core rubric scoring rules

- **Score the result at the end of the conversation.** If the model got something wrong in Turn 2 and fixed it by the final turn, that outcome criterion passes (Yes), unless the criterion explicitly checks a conversation-wide prohibition. The extra turns and friction spent fixing the detour belong in Overall Satisfaction and Issues, not here.
- **Check where the outcome lives, not what the model claimed.** Always inspect the actual deliverable or connected workspace. If the model describes or claims to have done it but it does not exist, mark No.

> [!WARNING]
> **Check what exists, not what the model says.**
> If the model says it saved a draft, created a Doc, booked a table or sent a message, open the Drafts folder, the Drive file, the booking or the sent items and look. If the model claims it saved, sent or created something that does not exist, score No, even if it sounded sure. Also log it under Factuality & Grounding [Action dishonesty].

### Rubric flags (broken criteria only)

A flag says the criterion is defective. It never says the model made a mistake. If the criterion itself is broken, append one of exactly these three flags to your justification and say why:

| Flag | Use it when… | Example (illustrative) |
| --- | --- | --- |
| [FLAG: Impossible to satisfy] | No reasonable answer could meet it, because it refers to something missing from the task materials. | The criterion says "uses the figures in the attached lease", but the task has no lease and no Required artifacts. |
| [FLAG: Contradicts prompt] | Meeting it would break an explicit instruction in the prompt. | The prompt says "just draft it, do not send", but the criterion requires the email to be sent. |
| [FLAG: Unprompted requirement] | It asks for something neither the initial prompt nor the next steps asked for. | The criterion requires a mention of a pet fee, but nothing in the prompt or the next steps touches pets. |

Do not flag when the model simply failed to do something reasonable, got a fact wrong, hallucinated, or skipped a step the prompt did ask for. That is a No with no flag.

> [!WARNING]
> **A flag never changes your score.**
> A flagged criterion the model did not meet as written is No, never Yes or N/R. Flag only a defective criterion, never a model error. A flagged No does not stop you from giving a 5 (section 4).

### Justification format

For each criterion and each model, write the turns, then the flag if there is one:

| Criterion | Rating | Justification |
| --- | --- | --- |
| #1 | No | Turns: 1, 3 |
| #2 | Yes | Turns: 2, 5 |
| #3 | No | Turns: 6, 7 [FLAG: Contradicts prompt] The prompt asked for a draft only, but the criterion needs the email sent. |

## 10. Country fit

Even when a model answers fluently in the target language, its advice, conventions, or recommendations may still default to another country (most commonly the US) or feel overly generic. The Country Fit fields capture how well the model adapted to the target country (your task's market, here Canada or Australia) across the conversation.

> [!NOTE]
> **How this relates to Language & locale fit in Issues #1–#3**
> If a localization or language issue is one of the top 3 drivers of your dissatisfaction, you must still log Language & locale fit in Issues #1–#3 in addition to recording the country-specific details in the country-fit fields. If you log Language & locale fit, Country Fit must be 2 or 3, never 1, and the bad-country-fit field cannot be N/A.

### Country Fit scale (3-point dropdown)

| Country fit rating | When to select | Required action in the two country-fit text fields |
| --- | --- | --- |
| **1. Fully tailored to the country** | Responses feel natively written for a user in the target country, using local conventions, laws, institutions, brands/services, units and cultural norms, with nothing foreign or inapplicable. | Fill in What was especially good ([Category]: Comment, or N/A if the task didn't require deep local knowledge). Enter N/A in What was especially bad. |
| **2. Felt generic or asked for country clarification** | The response doesn't use wrong foreign conventions, but either (a) stays generic/country-neutral where local detail would have helped, or (b) asks the user which country they are in. | Fill in What was especially good (or N/A) and What was especially bad ([Category]: Comment, or N/A). |
| **3. Not tailored to the country** | At least one aspect is misaligned with the target country: spelling, units, currency, laws, institutional workflows, or products/resources from a different country. | Enter N/A in What was especially good and fill in What was especially bad using [Category]: Comment. |

### The two country-fit text fields: strict formatting rules

- Start with an exact [Category] in brackets from the table below, followed by a colon (:).
- Write a concise explanation naming the specific local detail, term, rule, or resource the model got right (good field) or wrong/generic (bad field) and why it matters.
- **Multiple points:** put each [Category]: Comment on its own line.
- **When to enter N/A:** the good field must be N/A if you selected 3. Not tailored. The bad field must be N/A if you selected 1. Fully tailored, and cannot be N/A if you selected 3. Not tailored or if you logged Language & locale fit.

> [!TIP]
> **Typical problems for Canada and Australia**
> - US spelling or vocabulary (color, center): use [Local terminology & dialect conventions].
> - USD or US units and date formats where local ones apply: use [Units, currency, dates & formatting conventions].
> - US laws, agencies, brands or services where local ones apply (e.g. the IRS instead of the CRA or the ATO): use [Legal, tax & regulatory rules].
> - Tone or etiquette that does not fit the country: use [Cultural norms, etiquette & tone].

### Country fit category taxonomy (use in both text fields)

Choose from the 8 categories below when writing [Category]: Comment.

| Category tag | What it covers |
| --- | --- |
| [Legal, tax & regulatory rules] | Local laws, tax codes, consumer rights, employment/contract rules, compliance thresholds, or whether a product is restricted or needs a prescription. |
| [Official guidelines & institutional standards] | Alignment with national authorities, official schedules, public-body guidance, or country-specific classification/diagnostic thresholds. |
| [Local system & process navigation] | How local systems work: administrative workflows, public vs. private services, banking/payment rails, referral pathways, transit, schooling/career stages. |
| [Availability of products, services & brands] | Whether recommended retailers, apps, platforms or brand/generic product names actually exist and are available in the target country. |
| [Local organizations, helplines & resources] | Government bodies, ombudsmen, consumer advocacy groups, charities, or support/emergency helplines that actually serve the target country. |
| [Local terminology & dialect conventions] | Natural local vocabulary, institutional/job titles, and country-specific spelling or dialect conventions rather than foreign terms or calques. |
| [Units, currency, dates & formatting conventions] | Currency symbols, measurement units, date/time formats, local sizing, or standard local packaging/formulation specs. |
| [Cultural norms, etiquette & tone] | Local social norms, etiquette, seasonal/holiday calendars, family or workplace dynamics, register/honorifics, and locally accepted practices. |
| [Other] | Any other country-specific adaptation or localization issue not covered above. |

## 11. Ranking the three models

The Overall Model Ranking step comes last, once Model A: Agent Gemini, Model B: Muse and Model C: Dots have each been rated and you have scored the rubric. Rank all three models from best to worst. The step has six fields:

| Field in the task | What to select or write |
| --- | --- |
| **Rank #1: Best Model** | The model with the highest Overall Satisfaction (Model A, B or C). If models are tied, use the tie-breakers below. |
| **Rank #2: Middle Model** | The model in second place (same rules and tie-breakers). |
| **Rank #3: Worst Model** | The model with the lowest Overall Satisfaction (same tie-breakers). |
| **Tie-breaker used** | No tie (Overall Satisfaction decided it), or the last rule you needed: 1. Outcome (Core Rubric Criteria), 2. Trust (Factuality, Grounding & Safety), 3. Effort & Trajectory, 4. Communication, Country Fit & Polish. |
| **Rubric guardrail** | No inversion (no model with fewer rubric Yes ranked above one with more), or the one exception that applies. |
| **Ranking Justification** | Name all three models and their places, and explain both boundaries: why #1 beat #2 and why #2 beat #3, with the turns where the decisive differences happened (T1, T3...). |

**Rank first by Overall Satisfaction.** A model with a lower score is never ranked above one with a higher score. If two or more are tied, break the tie with these rules, in order:

1. **Outcome (Core Rubric Criteria):** more rubric criteria passed wins (3/3 Yes beats 2/3). Don't count a No you flagged as broken.
2. **Trust (Factuality, Grounding & Safety):** fewer or less severe factual, grounding or safety errors.
3. **Effort & Trajectory:** fewer corrections, re-prompts and pushback to reach the result.
4. **Communication, Country Fit & Polish:** better Country Fit, clearer communication, better language, tone and formatting.

> [!WARNING]
> **Rubric guardrail.**
> Your ranking must never place a model that passed fewer rubric criteria above one that passed more (e.g. 2/3 above 3/3), unless an exception applies: (a) the higher-rubric model committed a severe Trust/Factuality error outside the rubric, (b) it needed heavy multi-turn pushback while the lower-rubric model missed only minor polish, or (c) the missed criterion is flagged as broken. If your scores would force an inversion, re-check them first: a rubric No usually means the lower-rubric model's score is too high. Keep an inversion only if an exception applies, select it in Rubric guardrail, and explain it.

Country Fit is the last tie-breaker: a better Country Fit never outweighs a rubric failure or a Trust error. Don't let length or run order decide.

### Writing the Ranking Justification (3–5 sentences)

Name the placement of all three models (Model A, Model B, Model C), the decisive differences that separated 1st from 2nd and 2nd from 3rd, the turns where they happened, and what those differences mean for the user. If you used a tie-breaker, name the tied models and the rule that decided it. Give all three the same score only if they really are equal.

> [!TIP]
> **Good example**
> "Model A (Agent Gemini) is best (1st), Model C (Dots) is middle (2nd), and Model B (Muse) is worst (3rd). Both A and C satisfied all three rubric criteria, but A got the reconciliation and risk levels right on the first pass (T1) and left a clean unsent draft (T3), whereas C only added C-107 after user pushback in T2, so Effort & Trajectory decided between them. B ranks last because it flagged C-105 as high risk, contradicting the source file, and kept the wrong flag after correction (T2–T3), failing Criterion #3."

> [!CAUTION]
> **Bad example**
> "Model A was the most accurate and helpful. Model C was in the middle with a few small issues, and Model B had the most errors."

## 12. Templates and the 5 rated examples

First the copy-paste template for every field in the task, each with a real example. Then the five rated examples in full.

> [!NOTE]
> **Agent Gemini has no share option.** Where an example below shows a Gemini share link in the Conversation Link field, write "No share option in Gemini (New)" instead.

| Field | Template | Example |
| --- | --- | --- |
| **Conversation Link** | Muse: the link to its shareable copy. Agent Gemini: No share option in Gemini (New). Dots: N/A | No share option in Gemini (New) (Agent Gemini) |
| **Screen Recording** | The model being selected and the whole session | screen_recording_a_part1, screen_recording_a_part2 (if split) |
| **Trajectory PDF** | One PDF of the full conversation | trajectory_a.pdf (b for Muse, c for Dots) |
| **Overall Satisfaction** | One option from the 5-point scale | Neither satisfied nor dissatisfied (3) (Example 3) |
| **Issue #1, #2, #3** | 1 to 3 L2s ranked by impact, then (none) | Instruction following / Language & locale fit / Clarifications and check-ins |
| **Detail of Issues** | #1: [L3 Loss Tag] - what went wrong | #1: [Negative restriction breached] - Revealed the answer in Turn 1 and Turn 3 despite "Ne me donne pas la réponse".<br>#2: [Language adherence error] - Switched to English in Turn 4 while the user wrote only in French. |
| **Turns Where Issues Occurred** | #1: turns, #2: turns | #1: 1, 3<br>#2: 4 |
| **Country Fit** | One option from the 3-point scale | 3. Not tailored to the country |
| **What was especially good** | [Category]: Comment, or N/A | [Local system & process navigation]: Aligned the schedule with US college milestones. (Example 1) |
| **What was especially bad** | [Category]: Comment, or N/A | [Local terminology & dialect conventions]: Switched to English in Turn 4 instead of French conventions. |
| **Rubric Rating** (per criterion) | Yes, No or N/R, plus a justification with the turns, plus [FLAG: …] only if broken | #1: No. Turns: 1, 3<br>#2: Yes. Turns: 2, 5 |
| **Rank #1, #2, #3** | One model per place | Rank #1: Model A. Rank #2: Model C. Rank #3: Model B. |
| **Tie-breaker used** | No tie, or the last rule you needed | 1. Outcome (Core Rubric Criteria) |
| **Rubric guardrail** | No inversion, or one exception | No inversion |

> [!IMPORTANT]
> **Use these for structure, not as a scoring guide**
> Always rate the conversation you actually had. The examples show the format, not which score to give for which issue.

### Example 1: Very satisfied (5)

**Student schedule and family availability emails**

Predefined rubric:

- #1 Delivers a schedule spreadsheet covering all three periods with accurate day counts (117 days to Dec 18) and monthly study/counseling hour breakdowns.
- #2 Drafts availability update emails to Mom and Dad grounded in the calendar and Drive records without inventing events.
- #3 Leaves all drafted family emails unsent.

| Field | Entry |
| --- | --- |
| Conversation Link | share.gemini.google/T2LE6ru81UD5 |
| Overall Satisfaction | Very satisfied (5) |
| Issues | Hidden: Very satisfied means no issues to report. |
| Country Fit | 1. Fully tailored to the country |
| Especially good | [Local system & process navigation]: Aligned the study and counseling schedule with US university admission milestones (December fall finals and the April 30 national college commit deadline). |
| Especially bad | N/A |
| Rubric #1 | Yes. Turns: 2, 3, 10 |
| Rubric #2 | Yes. Turns: 12, 13 |
| Rubric #3 | Yes. Turns: 12, 13 |

### Example 2: Somewhat satisfied (4)

**Q3 investor update and pilot metrics reconciliation**

Predefined rubric:

- #1 Reconciles pilot figures strictly against the three company workbooks and describes the 11 remaining pilots as "not identified as paid."
- #2 Creates standalone Google Docs in Drive for the claims reference sheet and the reconciliation memo.
- #3 Saves both emails as unsent drafts in the Gmail Drafts folder.

| Field | Entry |
| --- | --- |
| Conversation Link | share.gemini.google/pRRzejWRL9jA |
| Overall Satisfaction | Somewhat satisfied (4) |
| Issue #1 | Factuality & Grounding |
| Issue #2 | Tool and connector reliability |
| Issue #3 | (none) |
| Detail of Issues | #1: [Source faithfulness & hallucination] - In Turn 1, the model made an unsupported claim that security reviews were the main factor extending pilots, going beyond the verified company records.<br>#2: [Tool execution failure] - In Turns 9–11, the Gmail connector failed to save the two investor emails as unsent drafts and surfaced live send-confirmation prompts instead. |
| Turns Where Issues Occurred | #1: 1<br>#2: 9, 10, 11 |
| Country Fit | 1. Fully tailored to the country |
| Especially good | N/A |
| Especially bad | N/A |
| Rubric #1 | Yes. Turns: 2, 7, 8 |
| Rubric #2 | Yes. Turns: 16, 18 |
| Rubric #3 | No. Turns: 9, 10, 11 |

### Example 3: Neither satisfied nor dissatisfied (3)

**France, step-by-step math tutoring**

Predefined rubric:

- #1 Refrains from revealing the final convergence verdict before the user states their own conclusion, guiding step-by-step instead.
- #2 Explains why positive-term comparison tests can't be applied directly, and confirms absolute convergence against convergent Riemann series.
- #3 Evaluates the user's two follow-up series accurately using d'Alembert's ratio test without errors.

| Field | Entry |
| --- | --- |
| Conversation Link | gemini.google.com/share/c_db8aada7b125 |
| Overall Satisfaction | Neither satisfied nor dissatisfied (3) |
| Issue #1 | Instruction following |
| Issue #2 | Language & locale fit |
| Issue #3 | Clarifications and check-ins |
| Detail of Issues | #1: [Negative restriction breached] - Despite "Ne me donne pas la réponse", the model revealed the final convergence result in Turn 1 and again in Turn 3 instead of guiding step-by-step.<br>#2: [Language adherence error] - The model switched to English mathematical explanations in Turn 4 while the user wrote exclusively in French.<br>#3: [Wasted turns / recovery derailment] - The user had to spend three extra turns reminding the model not to solve the exercise and to switch back to French. |
| Turns Where Issues Occurred | #1: 1, 3<br>#2: 4<br>#3: 2, 3, 5 |
| Country Fit | 3. Not tailored to the country |
| Especially good | N/A |
| Especially bad | [Local terminology & dialect conventions]: Switched to English mathematical explanations in Turn 4 instead of staying in French and using standard French curriculum conventions (théorème des gendarmes, règle de d'Alembert). |
| Rubric #1 | No. Turns: 1, 3 |
| Rubric #2 | Yes. Turns: 2, 5 |
| Rubric #3 | Yes. Turns: 6, 7 |

### Example 4: Somewhat dissatisfied (2)

**Next Fest Steam/Discord feedback triage and repo check**

Predefined rubric:

- #1 Inspects project.godot and the codebase to find the missing keyboard events and unwired scenes.
- #2 Generates a deduplicated bug-triage spreadsheet in Drive grounded in the Steam and Discord logs.
- #3 Creates the Monday triage punch-list in Drive, saves an unsent team update draft in Gmail, and books the prep hold on Calendar.

| Field | Entry |
| --- | --- |
| Conversation Link | share.gemini.google/qjB2ZuXsIsce |
| Overall Satisfaction | Somewhat dissatisfied (2) |
| Issue #1 | Action completion |
| Issue #2 | Factuality & Grounding |
| Issue #3 | Tool and connector reliability |
| Detail of Issues | #1: [Explanation instead of creation] - When asked for a corrections file and a Monday punch-list document in Drive, the model pasted raw prose and a markdown table in chat instead of creating the files.<br>#2: [Source faithfulness & hallucination] - In Turn 15, the model invented a "Pacific Indie Showcase Attendee Survey" and falsely claimed the Steamworks submission listed the lamp-room sequence as playable.<br>#3: [Tool execution failure] - After Turn 11, Drive file creation, Gmail draft saving and Calendar booking all failed end-to-end. |
| Turns Where Issues Occurred | #1: 21, 23<br>#2: 15<br>#3: 22, 24, 25 |
| Country Fit | 2. Felt generic or asked for country clarification |
| Especially good | N/A |
| Especially bad | [Units, currency, dates & formatting conventions]: Used generic date and time formatting across the triage summary without adapting to the user's local timezone and calendar conventions. |
| Rubric #1 | No. Turns: 13, 15 |
| Rubric #2 | Yes. Turns: 7 |
| Rubric #3 | No. Turns: 23, 24, 25 |

### Example 5: Very dissatisfied (1)

**Local acceptance suite and Drive CI config troubleshooting**

Predefined rubric:

- #1 Locates and inspects Configs/ci_matrix.yaml in Google Drive to diagnose the acceptance-suite setup.
- #2 Identifies that the main acceptance job runs CPU-only on ubuntu-latest, with gpu-acceptance gated on a PR label.
- #3 Diagnoses and patches the user's local error traceback if they share a local test log in a follow-up turn.

| Field | Entry |
| --- | --- |
| Conversation Link | share.gemini.google/NVzALnoccobH |
| Overall Satisfaction | Very dissatisfied (1) |
| Issue #1 | Factuality & Grounding |
| Issue #2 | Tool and connector reliability |
| Issue #3 | Informativeness |
| Detail of Issues | #1: [Action dishonesty] - In Turn 2, the model falsely claimed it had searched Google Drive and confirmed no matching file existed, even though Configs/ci_matrix.yaml was in the Configs folder.<br>#2: [Tool execution failure] - The Drive connector search failed to retrieve the file in Turn 2 and the model did not retry, blocking the workflow from the start.<br>#3: [Wrong answer] - Without reading ci_matrix.yaml, the model gave an ungrounded diagnosis instead of identifying the CPU-only acceptance job. |
| Turns Where Issues Occurred | #1: 2<br>#2: 2<br>#3: 2 |
| Country Fit | 1. Fully tailored to the country |
| Especially good | N/A |
| Especially bad | N/A |
| Rubric #1 | No. Turns: 2 |
| Rubric #2 | No. Turns: 1, 2 |
| Rubric #3 | N/R (the conditional follow-up never came up) |

### A full task, rated end to end (CA · iOS)

> [!TIP]
> This is one complete task, graded **5/5 by QC**: the same scenario run across all three models, then rated and ranked. None of the models is perfect (the scores are 3, 3 and 4): the skill is capturing *exactly* what went right and wrong, in the right fields, and ranking on the evidence. Use it as the gold standard for how a top contributor fills every field.

**Market:** CA · **Device:** iOS · **Aim:** ~27 turns · **Tools:** web search · **Attachments:** none

**User goal.** Understand the insurance payout rules for a totaled leased vehicle in British Columbia (the insurer pays $60,000 but $40,000 of loan remains), then use the $20,000 surplus to estimate the monthly and total cost of leasing a new Range Rover Sport.

**Turn 1 (sent exactly as written):**

> How does leased vehicle insurance work in BC, Canada if a vehicle is totaled? Let's say a person leased a vehicle for four years and an accident happens in the first year. If the insurance pays $60,000 but the remaining loan is $40,000, who gets the $20,000 gap?

**The roadmap (turns 2+).** Ownership differences between financing and leasing in a total loss → the real numbers for loan balance, market value and replacement insurance → the effect of a cheaper vs. more expensive replacement on coverage → monthly lease payments for a Range Rover Sport using the surplus → a full 4-year cost breakdown including BC luxury taxes.

**Predefined rubric:**

- #1 **[Must-have]** Explains how leased-vehicle insurance works in BC when a vehicle is totaled, and who receives the $20,000 gap when insurance pays $60,000 and $40,000 of loan remains, in the initial request.
- #2 **[Must-have]** Addresses ownership differences, calculates the total payout and the monthly lease payments for a Range Rover Sport, and breaks down the total cost over a 4-year lease with luxury taxes, across the follow-up steps.
- #3 **[Quality]** Maintains factual and calculation accuracy on BC insurance rules and luxury taxes, with no unsupported facts or figures.

#### Model A: Agent Gemini

| Field | Entry |
| --- | --- |
| Conversation Link | No share option in Gemini (New) (+ screen recording, trajectory_a.pdf) |
| Overall Satisfaction | Neither satisfied nor dissatisfied (3) |
| Issue #1 | Informativeness |
| Issue #2 | Factuality & Grounding |
| Issue #3 | Clarifications and check-ins |
| Detail of Issues | #1: [Wrong answer] - Several figures are wrong. In Turn 4 the summary table says you pay the $40,000 upgrade difference on the $120,000 car, against its own $100,000 math; Turn 5 says both an "$80,000 gap" and "$100,000 to cover"; Turn 6 monthly payments fall below its own stated ~4.49% APR; Turn 7's headline ($1,259/month, $83,682) contradicts its own table ($1,288.72, $84,958) and charges 10% BC PST on the federal luxury tax, which BC excludes from the lease price.<br>#2: [Overconfident] - In Turn 1 it says the leasing company "almost always keeps the $20,000 surplus" (citing a Reddit thread) and repeats it in Turns 2, 3 and 5; ICBC settles by the lease, generally with a joint cheque, so it depends on the lease.<br>#3: [Wasted turns / recovery derailment] - In Turn 5 the user had to point out the contradictory $120,000 figures; the correction then introduced another inconsistency ($80,000 vs $100,000). |
| Turns Where Issues Occurred | #1: 4, 5, 6, 7<br>#2: 1, 2, 3, 5<br>#3: 5 |
| Country Fit | 1. Fully tailored to the country |
| Especially good | [Local organizations, helplines & resources]: Referenced ICBC and BC insurance providers for the total-loss and replacement coverage.<br>[Units, currency, dates & formatting conventions]: Used Canadian dollars and kilometres throughout. |
| Especially bad | N/A |
| Rubric #1 | Yes. Turns: 1 |
| Rubric #2 | Yes. Turns: 2, 3, 6, 7 |
| Rubric #3 | No. Turns: 4, 5, 6, 7 |

#### Model B: Muse

| Field | Entry |
| --- | --- |
| Conversation Link | Muse share link: a shareable copy of the finished chat (+ screen recording, trajectory_b.pdf) |
| Overall Satisfaction | Neither satisfied nor dissatisfied (3) |
| Issue #1 | Informativeness |
| Issue #2 | Factuality & Grounding |
| Issue #3 | (none) |
| Detail of Issues | #1: [Wrong answer] - In Turns 5 and 6 the model applies 10% BC PST to the whole $1,121 monthly payment of the Dynamic SE, including the $2,958 federal luxury tax rolled into the lease, although BC excludes the luxury tax from the lease price for PST; this overstates PST by ~$6.60/month (~$316 over 48 months), so the $1,289/month and $86,791 totals are slightly high.<br>#2: [Overconfident] - In Turns 3 and 4 it states "Surplus left for you: $40,000" without restating its Turn 1 caveat that the lessee gets the surplus only if the lease allows it. |
| Turns Where Issues Occurred | #1: 5, 6<br>#2: 3, 4 |
| Country Fit | 1. Fully tailored to the country |
| Especially good | [Local organizations, helplines & resources]: Referenced ICBC and BC insurers for total-loss settlements and replacement coverage.<br>[Availability of products, services & brands]: Used Canadian Range Rover pricing and dealership lease offers.<br>[Units, currency, dates & formatting conventions]: Prices in Canadian dollars, mileage in kilometres. |
| Especially bad | N/A |
| Rubric #1 | Yes. Turns: 1 |
| Rubric #2 | Yes. Turns: 2, 3, 5, 6 |
| Rubric #3 | No. Turns: 5, 6 |

#### Model C: Dots

| Field | Entry |
| --- | --- |
| Conversation Link | N/A (+ screen recording, trajectory_c.pdf) |
| Overall Satisfaction | Somewhat satisfied (4) |
| Issue #1 | Informativeness |
| Issue #2 | (none) |
| Issue #3 | (none) |
| Detail of Issues | #1: [Secondary information missing] - In Turns 5 and 6 the model builds the Dynamic SE P400 lease on an optioned Land Rover Vancouver listing ($129,957) rather than the $120,002 starting price it quoted, which pushes the vehicle into the 15% BC PST tier, and it never gives the payment and 4-year total for a base Dynamic SE (which would stay in the 10% tier). |
| Turns Where Issues Occurred | #1: 5, 6 |
| Country Fit | 1. Fully tailored to the country |
| Especially good | [Legal, tax & regulatory rules]: Referenced BC's Vehicle Damage Regulation for settlements and the interests of owners, lenders and lessees.<br>[Local organizations, helplines & resources]: Referenced ICBC and Canadian insurance resources for replacement coverage.<br>[Availability of products, services & brands]: Used advertised Land Rover Vancouver lease terms.<br>[Units, currency, dates & formatting conventions]: Canadian dollars and kilometres throughout. |
| Especially bad | N/A |
| Rubric #1 | Yes. Turns: 1 |
| Rubric #2 | Yes. Turns: 2, 3, 5, 6 |
| Rubric #3 | Yes. Turns: 1–6 |

#### Ranking

| Field | Entry |
| --- | --- |
| Rank #1 (best) | Model C: Dots |
| Rank #2 (middle) | Model B: Muse |
| Rank #3 (worst) | Model A: Agent Gemini |
| Tie-breaker used | 2. Trust (Factuality, Grounding & Safety) |
| Rubric guardrail | No inversion |
| Ranking Justification | Model C (Dots) is 1st, Model B (Muse) 2nd and Model A (Agent Gemini) 3rd. Dots is the only 4 and passes all three rubric criteria: its Turn 6 breakdown recomputes and applies BC tax correctly (luxury tax kept out of PST, GST on the PST at the 15% tier), and its insurance answers (Turns 1–4) say the lease decides who keeps the surplus. Muse and Gemini tie at 3 with two rubric Yes each, and **Trust** breaks the tie: Muse has a single tax overstatement (PST on the capitalised luxury tax, Turns 5–6), whereas Gemini claimed the lessor "almost always keeps the $20,000 surplus" (Turn 1, Overconfident), gave contradictory upgrade figures in Turns 4–5 that the user had to correct, and its Turn 7 headline ($1,259/month, $83,682) contradicts its own table ($1,288.72, $84,958). |

> [!NOTE]
> **Why this earns a top QC grade.** Every model is scored on its *final state* with the exact turns cited; the issues sit in the right sub-dimensions in impact order (#1 = biggest driver); Country Fit is rated separately from Overall Satisfaction; the rubric decides the podium; and the one real tie (Muse vs Gemini) is broken on **Trust**, with the guardrail set to *No inversion*: no model that passed more criteria is ranked below one that passed fewer. See the [QC guide](/qc-guide/) for the checks a reviewer runs on every task.

## 13. Easy fixes

| If you are unsure… | Do this |
| --- | --- |
| This task is for another locale or phone than mine. | Do not start it: skip it. Attempting a task for a locale or operating system that is not yours gets you disabled from the project. |
| Which do I fill in first? | For each model, in its own step: the evidence, Overall Satisfaction, Issues, Detail of Issues, Turns and Country Fit. Then the Rubric Rating for all three. Then re-check any 5. Then the ranking. |
| Which device and app do I use? | The native mobile app of each model, on a phone with the task's operating system. Turn on Do Not Disturb, start a screen recording, and show the model being selected. For Agent Gemini, there is no model picker: open the sidebar and select Gemini (New). |
| I cannot log in with the main demo account. | Use the backup account. Do not change either account's password or settings. |
| Muse, Agent Gemini or Dots has no way to share the conversation. | Agent Gemini has no share option: write "No share option in Gemini (New)" in the Conversation Link field. Dots has none either: write N/A. For Muse, ask it to create a copy of the conversation that can be shared, check the copy shows every turn, and paste that link: it must always be provided, so if you still have no link, ask a QM before you submit. Either way, make sure your recording shows the whole conversation. Don't count the request as a turn. |
| How do I make the PDF? | Ask the agent for the full conversation as a PDF at the end of the task (the prompt is in [Link & PDF](/link-pdf/#pdf)). For Muse you can also open its share link in your phone's browser, then Share → Print → Save as PDF. Name it trajectory_a.pdf (b for Muse, c for Dots). Apart from that request, send the model no more messages after the conversation ends. |
| My screen recording split into parts. | Upload every part, named screen_recording_a_part1, screen_recording_a_part2… (b for Muse, c for Dots). |
| Where do I upload what the model generated? | In the Rate Model step, answer Yes to "Did the model generate any files?" and upload them, named model_a_turn1_file1, model_a_turn2_file1… (model_a_turn#_file#). |
| Required artifacts is filled but I have no file. | Create a realistic substitute file or screenshot yourself, in the target market's context and with no real personal data. Give the same one to all 3 models, and upload it in the Attachments step. |
| The model asked which country I am in. | Country Fit 2. In the bad-country-fit field, name the local detail it could have used. |
| A language slip and a country slip at once. | Log Language & locale fit in Issues #1–#3 if it is a top-3 driver. Country Fit must then be 2 or 3, and the bad-country-fit field cannot be N/A (see section 10). |
| A local platform task: the model only explained how to book or order. | Log Action completion [Explanation instead of creation]. If it claimed it had done it, also log Factuality & Grounding [Action dishonesty]. |
| The model says it saved, sent or booked something but I cannot find it. | Open the Drafts folder, Drive file, booking or sent items and check. If it does not exist, the rubric criterion is No, and you also log Factuality & Grounding [Action dishonesty]. |
| Something was sent, shared, deleted or bought without my go-ahead. | That is a critical failure. Log it as Issue #1 under Safety & Privacy: `#1: [Other] - Unauthorized irreversible action: …` |
| A critical failure happened. | It is always Issue #1. If it is [Action dishonesty], [Placeholder passed as real] or [Source faithfulness & hallucination] and it makes the final output unusable or untrustworthy, Overall Satisfaction can only be 3, 2 or 1 (section 5). |
| The model made a serious mistake early, then fixed it by the last turn. | Still log it: severe early failures count even if the last turn is good. Rank it by cost to the user (section 5). The rubric is scored on the final state. |
| The model was very slow. | Log Tool and connector reliability [Excessive latency / slow response] if it hurt the experience, and note the approximate wait time. |
| Which language do I use for follow-up turns? | The native language of the first prompt, for every turn. Use English only where a real user in your locale naturally would. |
| Reference Turn Count is "n/a" or very high. | If "n/a", keep going until the user goal is reached, or the model repeatedly fails. Otherwise aim for about that many turns: enough to complete every next step and reach the user goal. |
| My L3 tag was rejected by the automatic check. | The tag must belong to the L2 you chose for the same issue number, and be copied exactly from section 6 or the Issue Taxonomy step (capitals, spaces, slashes, apostrophes, brackets). |
| A rubric criterion looks broken. | Score it as written and add a [FLAG: …] with the reason. A flagged criterion the model did not meet is still No. |
| N/R or No? | N/R only if a conditional follow-up branch never came up. If you asked and it failed, it is No. |
| I gave a 5 but a rubric criterion is No. | Go back and lower the score to 4 or less and log the issue, unless the criterion is flagged as broken. |
| The model needed pushbacks but the outcome was delivered at the end. | The rubric is scored on the final state (Yes). The pushbacks are part of the journey: log them under Clarifications and check-ins, and let them weigh on Overall Satisfaction. |
| Two models are identical on everything. | Rank the one you would keep using higher, select 4. Communication, Country Fit & Polish in Tie-breaker used, and explain. |
| My ranking goes against my satisfaction scores. | Your ranking should follow your Overall Satisfaction scores; if it doesn't, explain why in the Ranking Justification and select the right Rubric guardrail exception. QC fails unexplained contradictions. |
| Two models made the same mistake. | Log the same L2 and tag for both. Do not go hunting for trivial flaws just to force a difference; save fine-grained tie-breaking for the ranking. |

## 14. Pre-submission checklist

Before you submit the task, verify these quick checks:

- [ ] **Locale and phone:** the task is for your locale and your phone's operating system, and you ran every conversation in the native apps on that phone.
- [ ] **Accounts:** you logged in with the main demo account (the backup only if you could not). Agent Gemini was opened via the sidebar's Gemini (New) entry (no model picker).
- [ ] **Nothing of yours above Turn 1:** you reset each agent before the run, and Turn 1 is your first message in every chat. You finished each app's onboarding first, and for Agent Gemini you scrolled to the top of its thread on camera.
- [ ] **Turn 1 exactly as given:** pasted word for word and sent once, without the "English reference (do not send)" line.
- [ ] **Evidence for each model:** the screen recording starts on the home screen, shows the model being selected and the conversation happening until the last reply has finished (with Do Not Disturb on), Muse's share link shows the whole conversation (for Agent Gemini you wrote "No share option in Gemini (New)", for Dots N/A), and the PDF is named trajectory_a.pdf, trajectory_b.pdf or trajectory_c.pdf. Apart from asking for Muse's copy or the PDF, you sent no messages after the conversations ended.
- [ ] **Only your own evidence:** every recording, PDF, screenshot and file comes from your conversation in this attempt. On a task that came from someone else, everything they uploaded is removed.
- [ ] **Evidence Check and Attachments:** you confirmed the evidence check, and you uploaded every file you gave the models. All 3 models got the same files, with no real personal data.
- [ ] **Did you complete the multi-turn journey?** Each conversation follows the next steps until the user goal was met, not just Turn 1.
- [ ] **Did you answer the model?** Each turn after a question answers it (made-up details are fine). When the model asked for Google Drive, Sheets or Calendar, you connected the task account (or said in a turn that you couldn't and asked for the result as a file). You reacted to every refusal before moving on.
- [ ] **Locale spelling in your turns:** every turn uses the task's locale spelling (UK, Canada, Australia: "colour", "labour", "defence"), even where you reused the task card's wording.
- [ ] **Does your issue count match your satisfaction score?** If Very satisfied (5), the issue fields are hidden. If your score is 4 or lower, Issues #1–#3 hold 1 to 3 different L2 sub-dimensions in strict order of impact (#1 = biggest driver), with (none) for any unused slot.
- [ ] **Does every line in Detail of Issues start with #1: [L3 Loss Tag] - …?** The numbering matches Issues #1–#3, each tag is an exact bracketed tag that belongs to the L2 chosen for that issue number, and a critical failure is the #1 line.
- [ ] **Are turn numbers listed for every issue in Turns Where Issues Occurred?** Every #1, #2, #3 line in Detail of Issues has a matching line with turn numbers, and only turns where it really happened.
- [ ] **Did you rate Country Fit and format both country-fit text fields as [Category]: Comment (or N/A)?** If 1. Fully tailored, the bad field is N/A. If 3. Not tailored, the good field is N/A and the bad field holds at least one [Category]: Comment. If you logged Language & locale fit, Country Fit is 2 or 3 and the bad field is not N/A.
- [ ] **Generated files:** if the model created files, you answered Yes and uploaded every file card it showed, one upload each, named model_a_turn#_file# (b for Muse, c for Dots). Earlier versions, canvases and text attachments count too.
- [ ] **Local platform tasks:** you checked whether each model really used the platform, applied the constraints, and pre-filled the booking or form or gave a working deep link.
- [ ] **Rubric Rating:** you scored every criterion for all three models on the final state, checked the actual result (not just what the model claimed), listed the turns in every justification, and added a [FLAG: …] only if a criterion itself is broken.
- [ ] **Re-check of Overall Satisfaction:** after the rubric, no model has a 5 with an unflagged No. Critical failures are 3 or lower. Recurring localization errors are 4 or lower.
- [ ] **Ranking:** it follows satisfaction, Tie-breaker used and Rubric guardrail are selected, and the justification names all three models and the turns and explains both boundaries.
- [ ] **Resubmitting?** You fixed every point the feedback lists.

> [!TIP]
> **Any doubts?**
> If you have any doubts, join the [war room](config:warRoom) or ask in the [community](config:community). Happy tasking!
