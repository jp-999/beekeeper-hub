// The Troubleshooting section's step-by-step fixes, one page per problem (Quick-Self Help, the FAQ, comes first):
//   Can't open Gemini, Reset an agent, and Link & PDF. Built from the hub's earlier Troubleshooting page, the
//   guidelines (sections 2 and 3) and the QM team's wording for Agent Gemini's link field.
// These pages are the one place for: resetting an agent, the Conversation Link of each model, and the trajectory PDF.
// Other pages say it in one line and link here. Text rules: plain English, short, no em dashes.

export default {
  gemini: {
    id: 'gemini-access',
    title: 'Can’t open Agent Gemini',
    nav: 'Can’t open Gemini',
    icon: 'phone',
    summary: 'Gemini (New) isn’t in the sidebar, or won’t open? Look in the right place, then try these fixes in order.',
    /* From the team's pull request #7: why it happens isn't known yet, the fixes to try in order, and what to tell a QM. */
    note: { title: 'We don’t know yet why this happens.', text: 'It looks like the Gemini app can take time to update on some phones. Try the fixes below in order, and check after each one.' },
    first: {
      title: 'First, look in the right place',
      text: 'In the Gemini app, open the **sidebar** and tap **Gemini** tagged **New**, at the top. There is no model picker.',
      phone: 'gemini', video: 'open-gemini',
      wrong: 'Flash, Carbon, Neon, Hydrogen or Auto in the header means it’s the wrong one, and the attempt fails.'
    },
    tryTitle: 'Things to try, in order',
    tryText: 'After each one, open the Gemini app, open the sidebar and look for **Gemini (New)**. Tick what you tried. Menu names vary a little by phone.',
    tries: [
      { on: 'Any phone', text: 'Close the Gemini app completely and open it again.' },
      { on: 'Any phone', text: 'Check you are signed in with the task’s demo account, not your own. If not, switch to it.' },
      { on: 'Any phone', text: 'Update the Gemini app in the store. On Android, open its Play Store page and tap **Open** from there.' },
      { on: 'Any phone', text: 'Sign out of the Gemini app and sign in again with the demo account.' },
      { on: 'Any phone', text: 'Use the backup account if the main one does not show Gemini (New).' },
      { on: 'Any phone', text: 'Reset the agent from a browser on a PC.', link: { label: 'Reset an agent', route: 'reset' } },
      { on: 'Android', text: 'Turn the app off and on again: Settings › Apps › Gemini › **Disable**, then **Enable**.' },
      { on: 'Android', text: 'Clear the app’s data, then sign in again: Settings › Apps › Gemini › Storage › **Clear storage**.' },
      { on: 'Any phone', text: 'Delete the app and install it again.' },
      { on: 'Any phone', text: 'Restart the phone.' },
      { on: 'Any phone', text: 'Switch between Wi-Fi and mobile data, and turn off any VPN.' },
      { on: 'Last resort', text: 'Skip the task.' }
    ],
    tell: {
      title: 'Still not there? Tell us',
      text: 'We need responses from everyone, with or without access: check the app with your assigned demo account and upload a screenshot in the 2-minute survey. If you test on both iOS and Android, submit one response per device.',
          link: { label: 'Open the 2-minute survey', config: 'survey' },
      send: ['your phone model', 'its Android or iOS version', 'the Gemini app version', 'which account you used (main or backup)', 'a screenshot of the sidebar', 'which fixes you tried']
    },
    more: { label: 'Record the conversation, step 2: Open the right model', route: 'record', anchor: 'step-2' }
  },

  reset: {
    id: 'reset',
    title: 'Reset an agent',
    icon: 'redo',
    summary: 'Before every run, so nothing from an earlier task or run carries over into the new one.',
    why: 'Turn 1 must be your first message in the chat. A reset clears earlier messages and memory.',
    flow: [
      { icon: 'monitor', label: 'A browser on a PC', small: 'Not the phone app' },
      { icon: 'redo', label: 'Reset the agent', small: 'Steps below' },
      { icon: 'phone', label: 'Start fresh on your phone', small: 'Then record' }
    ],
    models: [
      {
        id: 'gemini', name: 'Agent Gemini', letter: 'A', tone: 'blue',
        steps: ['Open Gemini in your browser (PC).', 'Open Agent Gemini.', 'Open the debug options: the gear, top-right corner.', 'Select **Delete Everything (RCS, Monothread, Heartbeat)**.'],
        shot: { src: 'media/reset/agent-gemini.jpg', alt: 'Agent Gemini: open the debug options top-right, then “Delete Everything (RCS, Monothread, Heartbeat)”' }
      },
      {
        id: 'muse', name: 'Muse', letter: 'B', tone: 'gold',
        steps: ['Open Muse in your browser (PC).', 'Go to **Settings**.', 'Open **Data controls**.', 'Select **Reset Muse**.', 'Type the agent name exactly as it shows in your chat (usually **Muse**) to confirm.'],
        shot: { src: 'media/reset/muse.jpg', alt: 'Muse: Settings, then Data controls, then Reset Muse, then type the agent name to confirm' }
      },
      {
        id: 'dots', name: 'Dots', letter: 'C', tone: 'green',
        steps: ['Open GPT (ChatGPT) in your browser (PC).', 'Open Dots.', 'Click the **three dots**, top-right corner.', 'Select **Advanced**.', 'Click **Delete**.'],
        shot: { src: 'media/reset/dots.jpg', alt: 'Dots: the three-dots menu, then Advanced, then Delete' }
      }
    ],
    after: {
      title: 'Then, on camera',
      items: [
        { icon: 'alert', text: 'Agent Gemini keeps one continuous thread: **scroll to the top** and check nothing of yours is above Turn 1.' },
        { icon: 'no', text: 'Typing “start fresh” or “let’s start a new thread” doesn’t clear it. It adds a message of yours.' },
        { icon: 'ok', text: 'Finish the app’s onboarding (such as “Want to give me a name?”) before the rated conversation.' }
      ]
    },
    more: { label: 'Common errors 1: Nothing of yours above Turn 1', route: 'common-errors', anchor: '1-nothing-of-yours-above-turn-1' }
  },

  link: {
    id: 'link-pdf',
    title: 'Link & PDF',
    icon: 'link',
    summary: 'At the end of the task, each agent needs two things: what goes in the Conversation Link field, and the PDF of the full conversation.',
    field: 'Conversation Link',
    never: 'Never paste a private or address-bar link.',
    /* From the team's pull request #7: the warning, the flow chart, the 1:1 check and the common questions. */
    finished: { title: 'Check that the conversation is really finished.', text: 'All next steps done and the user goal met. If the agent’s last message asks you a follow-up question, even after the goal is met, you still need to answer it.', link: { label: 'Play the user: the game ends on it', route: 'role', anchor: 'step-2' } },
    /* The flow chart, one box per line (the build draws it: see flowChart in scripts/build.mjs). */
    flow: [
      'start: The conversation is finished | Which agent is it?',
      'agent Agent Gemini | A',
      '  no: The share link option is gone | Write **No share option in Gemini (New)** in the Conversation Link field and go on to the prompt',
      'agent Dots | C #3',
      '  no: Write **N/A** in the Conversation Link field | Dots never has a shareable link option',
      'agent Muse | B #2',
      '  do: Ask Muse for the page: send this prompt',
      '  prompt: turn this full chat into a shareable page without changing anything',
      '  ask: Did Muse give you the [published page](/link-pdf/#muse) link?',
      '  yes: Paste it in the Conversation Link field',
      '  no: Send the prompt again | back',
      '    stop: Got a PDF link? | That is not the page: don’t accept it',
      'step: Create the PDF: send this prompt',
      'prompt: Create a downloadable PDF from this entire conversation. Include every message from me and every reply from you in full, in the original language and order. Preserve the wording, lists, tables and code. Include only the transcript in the PDF. Do not include this turn if possible.',
      'ask: Are the words exact, 1:1, between the PDF and the conversation? | Including any code or text the goal asked for',
      'yes: Upload the PDF',
      'no: Ask the agent to create it again | back'
    ].join('\n'),
    exact: { title: 'Always check that the words are exact, 1:1, between the PDF and the conversation.', text: 'Open the PDF next to the conversation before you upload it. If a word is different, or something is missing, ask the agent to create it again.' },
    models: [
      { id: 'gemini', name: 'Agent Gemini', letter: 'A', tone: 'blue', has: 'No shareable link', value: 'No share option in Gemini (New)', copy: true, how: 'Write exactly this. It’s the wording used in accepted tasks.', also: 'Your recording must still show you opening **Gemini (New)** and the whole conversation.' },
      { id: 'muse', name: 'Muse', letter: 'B', tone: 'gold', has: 'No share button: make a shareable page', value: 'muse.ai/s/your-conversation…', how: 'Always paste the link of the shareable page Muse makes for you. It works as the link.', jump: { label: 'How to make it', anchor: 'muse' } },
      { id: 'dots', name: 'Dots', letter: 'C', tone: 'green', has: 'No share option', value: 'N/A', copy: true, how: 'Write N/A.', also: 'Your recording must still show you opening your Dot and the whole conversation.' }
    ],
    questions: [
      { q: 'The goal asks for code, or something similar that is text, and what the agent produces is not listed as an artifact in the task. What do I do?', a: 'Then the code must be inside the PDF transcript, in full and word for word.' },
      { q: 'Does the prompt for the transcript have to be included in the same transcript?', a: 'No. Do not count the transcript request or its iterations as turns, and do not add them to the transcript.' },
      { q: 'If I finish the main goal and achieve all the steps, but the model asks me if I want to do something more, can I ignore it?', a: 'No. You need to answer that quick hint: refuse naturally, and this turn needs to be in the transcript. Then you can end. The idea is that the last turn is now not the main goal but this response to the follow-up, as we always need to answer follow-ups.' }
    ],
    muse: {
      title: 'Muse: make the shareable page',
      when: 'Only once the conversation is finished. The page is a snapshot: it won’t update if you keep chatting.',
      steps: [
        { title: 'Finish the conversation first', text: 'Every next step done, the user goal met.' },
        { title: 'Ask Muse for the page', text: 'Send one last message. If it doesn’t make the page, send it again until it does:', prompt: 'turn this full chat into a shareable page without changing anything' },
        { title: 'Approve the publish step', text: 'Muse publishes the page from its **Share** menu. It needs your one-tap approval each time, and it makes a public link anyone with the link can open.' },
        { title: 'Check the page', text: 'Open the link and check it shows every turn, from Turn 1 to the end.' },
        { title: 'Paste the link', text: 'In Muse’s Conversation Link field.' }
      ],
      shot: { src: 'media/troubleshooting/muse-publish-step.png', alt: 'Muse’s reply about the publish step: it turns the full transcript into a clean, readable page that you publish from its Share menu. Publishing needs your one-tap approval each time and creates a public link anyone with the link can open. The page won’t update if you keep chatting.' },
      example: { label: 'muse.ai/s/lottery-ticket-conversation…', url: 'https://muse.ai/s/lottery-ticket-conversation-ie6xqxekxoxexlxjxc/zjpE-CnRFWWILYOTHsrWqDL5y3EAzcgyUhd1z4gMEwM' },
      /* How to tell the published page from the PDF offer (from pull request #7). */
      compare: {
        title: 'How to tell the published page from the PDF offer',
        lead: 'Muse may answer with a PDF instead of a page. Don’t follow that one.',
        head: ['', 'The published page: use it', 'The PDF offer: don’t accept it'],
        rows: [
          ['What Muse says', 'It publishes a page from its **Share** menu and asks for your **one-tap approval**', 'It offers to make a **PDF** with a **temporary download link**'],
          ['The link', 'A public page link that stays live', 'A download link that expires in 2 days (48 hours)'],
          ['What you do', 'Approve, check the page, paste its link in the Conversation Link field', 'Don’t accept it: it is not the page. Send the prompt again until you get the page']
        ]
      },
      tips: [
        { tone: 'warn', title: 'Not a turn', text: 'This last message only gets the link. Don’t count it as a turn, and don’t rate it.' },
        { tone: 'note', title: 'Can’t make the page?', text: 'Ask a QM in the War Room, with your Conversation ID, before you submit.' }
      ]
    },
    pdf: {
      title: 'The trajectory PDF, for every model',
      text: 'One PDF per model of the whole conversation: every prompt and every reply, readable and in order.',
      names: [['A', 'blue', 'trajectory_a.pdf', 'Agent Gemini'], ['B', 'gold', 'trajectory_b.pdf', 'Muse'], ['C', 'green', 'trajectory_c.pdf', 'Dots']],
      prompt: 'Create a downloadable PDF from this entire conversation. Include every message from me and every reply from you in full, in the original language and order. Preserve the wording, lists, tables and code. Include only the transcript in the PDF. Do not include this turn if possible.',
      steps: [
        { title: 'Finish the whole conversation first', text: 'Once you ask for the transcript, don’t send any more task messages.' },
        { title: 'Send this prompt to the agent', text: 'Copy it as it is:', prompt: true },
        { title: 'Download the PDF right away', text: 'A temporary download link can expire within 48 hours, and anyone who has it can open it.' },
        { title: 'Check it word for word', text: 'Every message and every reply in full, in order, exact 1:1 with the conversation, the last reply included. Something missing or different? Ask the agent to make it again.' },
        { title: 'Upload it in that model’s slot', text: 'Named **trajectory_a.pdf** (b for Muse, c for Dots). Check the upload finished.' }
      ],
      muse: 'Muse: you can also open its shareable page in your phone’s browser, then Share, Print, Save as PDF.',
      more: { label: 'Guidelines 3: Fields in each Rate Model step', route: 'g3', anchor: 'fields-in-each-rate-model-step' }
    }
  },

  /* The QM team's note on required artifacts: on the Troubleshooting landing page, the task pages and in Quick-Self Help. */
  artifacts: 'Some tasks come with required artifacts. If they are seeded in the task, you must use the seeded ones. If they are not seeded, you need to create them: you can make them yourself, with the help of AI, or search for them online. In every case, pay close attention to any PII.'
};
