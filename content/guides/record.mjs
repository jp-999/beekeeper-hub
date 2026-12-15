// "Record the conversation": what goes in the recording, step by step.
// Every rule here restates the guidelines; `more` links to the full rule.
export default {
  id: 'record',
  group: 'task',
  icon: 'record',
  title: 'Record the conversation',
  summary: 'What to record, in what order, and what to leave for after you stop.',
  minutes: 3,
  inShort: [
    'One recording per model: from the phone’s home screen to the model’s last reply.',
    'While you record, only run the conversation. Check facts and open deliverables after you stop.',
    'Rate afterwards, from the conversation you uploaded.'
  ],
  steps: [
    {
      title: 'Before you press record',
      text: 'Set up the phone so the recording shows nothing but the task.',
      do: [
        'Check that the task’s market and phone match yours. If not, skip the task.',
        'Have any files ready, the same ones for every model.',
        'Reset the agent before every run, in a browser on a PC (steps on Troubleshooting).',
        'Finish each app’s onboarding (such as “Want to give me a name?”) before the rated conversation.',
        'Turn on Do Not Disturb, then start the screen recording on the home screen.'
      ],
      dont: [
        'Don’t continue a chat that already holds another task: memory can leak into the replies.',
        'Don’t leave personal emails, names, notifications or saved passwords where they can show.'
      ],
      visual: [{ kind: 'phone', variant: 'record', caption: 'Do Not Disturb on, recording from the home screen' }, { kind: 'timeline', items: ['Reset', 'Do Not Disturb', 'Record', 'Home screen', 'Open the app', 'Select the model', 'Turn 1', 'Next steps', 'Last reply', 'Stop'], highlight: [0, 1, 2, 3] }],
      more: { label: 'Evidence rules', route: 'g2-evidence-rules' }
    },
    {
      title: 'Open the right model, on camera',
      text: 'The recording must show you opening the app and selecting the model.',
      do: [
        'Agent Gemini: Gemini app, open the sidebar, tap “Gemini” tagged “New”. There is no model picker.',
        'Muse: the Muse app.',
        'Dots: the ChatGPT app, then the Dot tab.',
        'Agent Gemini keeps one continuous thread: scroll to the top on camera and check that nothing of yours is above Turn 1.',
        'Run everything on the phone, in each model’s own app.'
      ],
      dont: [
        'Agent Gemini: if the header shows Flash, Carbon, Neon, Hydrogen or Auto, the attempt fails.',
        'Don’t type “start fresh” or “let’s start a new thread”: it doesn’t clear the thread, it adds a message of yours.',
        'Dots: the Home tab, “Ask ChatGPT” and plain ChatGPT are not Dots.'
      ],
      visual: [{ kind: 'phone', variant: 'gemini', caption: 'Agent Gemini: sidebar, then Gemini (New)' }, { kind: 'video', video: 'open-gemini' }],
      more: { label: 'Opening Agent Gemini', route: 'g2-opening-agent-gemini-gemini-new' }
    },
    {
      title: 'Send Turn 1 exactly',
      text: 'Paste the Turn 1 prompt as written, in the native language, and send nothing before it.',
      do: [
        'Copy and paste it word for word, and send it once.',
        'Leave out the “English reference (do not send)” line: it’s for you only.',
        'Give the files to the model before the prompt that needs them.'
      ],
      dont: [
        'Don’t retype, dictate, edit or translate it: one changed word invalidates the conversation.',
        'Don’t drop words, and don’t send it twice.'
      ],
      visual: { kind: 'phone', variant: 'chat', caption: 'Turn 1 pasted exactly, then the next steps in your own words' },
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Carry on like a real user',
      text: 'Turn each next step into a natural first-person message, until the user goal is met.',
      see: { text: 'See a whole conversation, turn by turn', label: 'Play the user', route: 'role' },
      visual: { kind: 'rewrite', from: 'The user might ask for a cheaper option.', to: 'Is there anything a bit cheaper? Under $100 would be great.' },
      do: [
        'Cover every next step. One step can take several turns.',
        'Answer the model’s questions (a date, a postal code, a listing). Made-up details are fine.',
        'Asked to connect Google Drive, Sheets or Calendar? Connect the task account. If you can’t, say so and ask for the result as a file.',
        'It refuses? React to the refusal (rephrase, or ask why) before the next step.',
        'If it gets something wrong, push back or clarify once or twice, as a real user would.',
        'Keep going until the goal is met, or the model keeps failing and can’t recover.'
      ],
      dont: [
        'Don’t stop after Turn 1.',
        'Don’t paste the step text (“The user might ask…”) or another model’s answer.',
        'Don’t steer the chat around the rubric: you score it afterwards.'
      ],
      more: { label: 'Rules for carrying on the conversation', route: 'g2-rules-for-carrying-on-the-conversation' }
    },
    {
      title: 'While recording: only the conversation',
      text: 'The recording, PDF and files may show only the task conversation. Research, fact-checking and opening other apps all wait until you stop.',
      do: [
        'Stay in the model’s app for the whole session.',
        'Keep the waiting time in: don’t cut it out.'
      ],
      dont: [
        'Don’t switch to a browser or another app to check facts mid-recording.',
        'Don’t record yourself scrolling through a finished chat: the recording shows the conversation happening.',
        'Don’t let notifications, contacts or messages appear.'
      ],
      visual: { kind: 'phone', variant: 'focus', caption: 'The recording shows only the conversation' },
      callout: { kind: 'tip', title: 'Checking facts is for later', text: 'You check the facts and open what the model made when you rate, after you stop recording. The rubric isn’t even shown until the Rubric Rating step.' },
      more: { label: 'Evidence Check', route: 'g3-evidence-check-and-attachments-steps' }
    },
    {
      title: 'Finish, stop, and save the evidence',
      text: 'Stop when the model’s last reply has finished. Then get the link (Muse only) and the PDF.',
      do: [
        'Agent Gemini: no share option. Write N/A.',
        'Muse: one last message asking for a shareable copy. It isn’t a turn: don’t rate it.',
        'Dots: no share option. Write N/A too.',
        'Get the trajectory PDF: every prompt and reply, readable. Agent Gemini and Dots: ask the agent for it at the end (the prompt is on Troubleshooting).'
      ],
      dont: [
        'Don’t send the model more messages once the conversation is over.',
        'Muse: don’t write N/A. No link? Write “No share option in Muse”.'
      ],
      visual: { kind: 'image', src: 'media/troubleshooting/muse-publish-step.png', alt: 'Muse’s reply about the publish step: you approve it with one tap, and it creates a public link anyone with the link can open' },
      more: { label: 'Getting the Conversation Link', route: 'g2-getting-the-conversation-link' }
    },
    {
      title: 'Now check the facts, then rate',
      text: 'With all three conversations done and recorded, look at what really happened.',
      visual: { kind: 'timeline', items: ['Record all three', 'Stop recording', 'Check the facts', 'Rate'], highlight: [2, 3] },
      do: [
        'Open what the model says it made: the draft, the file, the booking.',
        'Check figures, dates, prices, tax rates and legal rules against an official source.',
        'Rate each model: Overall Satisfaction, Issues, Country Fit. Then the rubric, then the ranking (UK: the SxS).'
      ],
      dont: [
        'Don’t rate an earlier run: rate the conversation in your PDF and recording.',
        'Don’t list an issue the conversation doesn’t show.'
      ],
      callout: { kind: 'warn', title: 'A wrong fact caps the model', text: 'A wrong fact the user could act on caps that model at 3.' },
      more: { label: 'Common errors: rate what you uploaded', route: 'common-errors' }
    },
    {
      title: 'Upload complete evidence',
      text: 'For each model, in its own slot: the link (or N/A), the recording, the PDF and every file it made.',
      do: [
        'Upload every part of a split recording, in order: screen_recording_a_part1, _part2…',
        'Name the PDF trajectory_a.pdf (b for Muse, c for Dots).',
        'Upload every file card the model showed, one upload each: model_a_turn1_file1… Earlier versions (a file in Turn 2 and again in Turn 4), canvases and text attachments count too.',
        'Task came from someone else? Remove everything they uploaded. “Model X is kept” means your own recording of that model, never their files.',
        'Check large files finished uploading.'
      ],
      dont: [
        'Don’t upload a summary, a Notepad copy or another model’s screenshot as the PDF.',
        'Don’t reuse anyone else’s evidence: it leads to removal from the project.'
      ],
      visual: { kind: 'phone', variant: 'upload', caption: 'Each file in its own model’s slot' },
      more: { label: 'Fields in each Rate Model step', route: 'g3-fields-in-each-rate-model-step' }
    }
  ],
  next: { label: 'Rate Overall Satisfaction and Issues', route: 'satisfaction' }
};
