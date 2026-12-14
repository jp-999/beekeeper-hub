// "Play the user": one made-up conversation, built up turn by turn. Proposed by the team (a QM),
// then checked against the guidelines (section 2) and the Common errors page.
// Every step draws the same story map at a later stage: `stage` says how many beats are shown,
// `rule` puts a hard rule above it in red. Beats: start (Turn 1), own (a message of yours that
// isn't a task step: a follow-up, a push back, the close), step (a task step), off (the model drifts).

const story = {
  kind: 'storymap',
  alt: 'A line of eight numbered turns ending at the goal. Twice the model leaves the line and a push-back brings it back.',
  beats: [
    { k: 'start', turn: 1, label: 'Turn 1', say: '“I want a weekend away. Any ideas?”', clip: true, at: 1 },
    { k: 'own', turn: 2, label: 'Follow-up', re: '“Sure! Where would you like to go?”', say: '“Not too far from home.”', at: 2 },
    { k: 'step', turn: 3, label: 'Step 1', re: '“Close to home, then. What’s your budget?”', say: '“We have about $600.”', at: 3 },
    { k: 'step', turn: 4, label: 'Step 2', re: '“Great. Mountains, city or coast?”', say: '“By the coast.”', at: 4 },
    { k: 'off', label: 'Drifts', say: '“How about a week in Bali?”', at: 5 },
    { k: 'own', turn: 5, label: 'Push back', say: '“Too far. Somewhere nearby?”', at: 6 },
    { k: 'off', label: 'Drifts', say: '“Bali has great beaches…”', at: 7 },
    { k: 'own', turn: 6, label: 'Push back', say: '“No. A short drive, on the coast.”', at: 8 },
    { k: 'step', turn: 7, label: 'Step 3', re: '“Got it: the coast, a short drive away.”', say: '“Plan both days, as a document.”', at: 9 },
    { k: 'own', turn: 8, label: 'Close', re: '“Here is your plan document. Anything else?”', say: '“No thanks, that’s all I need.”', at: 10 }
  ],
  goal: { label: 'Goal', done: 'Goal ✓', say: '“You’re welcome. Enjoy the weekend!”', at: 11 },
  skip: { at: 5, from: 4, to: 8, label: 'Not a shortcut' }
};
const at = (stage, more) => ({ ...story, stage, ...more });
const RULES = { label: 'Rules for carrying on the conversation', route: 'g2-rules-for-carrying-on-the-conversation' };

export default {
  id: 'role',
  group: 'task',
  icon: 'chat',
  title: 'Play the user: the road to the goal',
  summary: 'One made-up conversation, turn by turn. Press Next to add the next piece.',
  minutes: 3,
  inShort: [
    'Paste Turn 1 exactly, then cover every next step in your own words, reacting to each reply.',
    'When the model drifts, answer it and steer it back, once or twice. Never force your next step.',
    'Stop only at the goal: the plan, file or draft made, and no question left unanswered.'
  ],
  steps: [
    {
      title: 'First: what the task gives you',
      text: 'Scenario Details give you **Turn 1, the next steps, a turn count and the user goal.** Plan the whole conversation from them **before you record**, so you never have to stop and think on camera.',
      visual: {
        kind: 'storymap',
        alt: 'The task gives you Turn 1, the next steps, a reference turn count and the user goal. You plan the script from them before you record.',
        intro: {
          gives: 'Scenario Details give you',
          rows: [
            ['start', '1', 'Turn 1', '“I want a weekend away. Any ideas?”'],
            ['step', '3', '3 next steps', ['Budget under $600', 'By the coast', 'A two-day plan']],
            ['own', '8', 'About 8 turns', 'Reference Turn Count: more than the steps. If it says n/a, go until the goal is met.'],
            ['goal', '', 'The user goal', 'A plan document']
          ],
          plan: 'You plan the script',
          planNote: 'before you record',
          rec: 'Then you record it'
        }
      },
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Start: paste Turn 1',
      text: '**Copy it exactly and send it once**, without the English reference line. If the task gives a file, attach it now: the same file for every model (3 in Canada and Australia, 2 in the UK).',
      visual: at(1, { rule: 'Turn 1 is copied exactly. One changed word invalidates the conversation.' }),
      callout: { kind: 'warn', title: 'Nothing of yours above Turn 1', text: 'Turn 1 must be your first message in the chat, so reset the agent before every run. Agent Gemini keeps one continuous thread: if you used it before, scroll to the top on camera and check. Typing “start fresh” doesn’t clear it. Finish the app’s onboarding first.' },
      more: { label: 'Task attachments', route: 'g2-task-attachments' }
    },
    {
      title: 'Your next message is a turn',
      text: 'This task has 3 steps but asks for about **8 turns**, so you add **follow-ups a real user would ask**.',
      visual: at(2),
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Now the task’s first step',
      text: 'Say it **in your own words**, in the task’s language, as a user in your country would.',
      visual: at(3),
      callout: { kind: 'tip', title: 'Your locale’s spelling', text: 'Write every turn in it, even when you reuse the task card’s wording: “colour”, “labour”, “defence” in the UK, Canada and Australia.' },
      more: RULES
    },
    {
      title: 'Then the next step',
      text: 'One step at a time, **reacting to the last reply**.',
      visual: at(4, { rule: 'Cover every step. Skipping even one invalidates the conversation.' }),
      callout: { kind: 'note', title: 'When the model needs something', text: 'It asks for details or a document? Answer in your next turn: made-up details are fine. It asks you to connect Google Drive, Sheets or Calendar? Connect the task account, or say in a turn that you can’t and ask for the result as a file. It refuses? React first: rephrase, or ask why.' },
      more: RULES
    },
    {
      title: 'The model drifts',
      text: 'Its reply leaves the road. **React to it first**: that is how a real user talks.',
      visual: at(5, { rule: 'Never ignore the model and force your next step.' }),
      more: RULES
    },
    {
      title: 'Guide it back',
      text: 'Answer what it said and **steer it back naturally**. That is a turn too.',
      visual: at(6),
      more: RULES
    },
    {
      title: 'Still off?',
      text: 'Sometimes once is not enough. **Don’t give up, and don’t skip ahead.**',
      visual: at(7),
      more: RULES
    },
    {
      title: 'Guide it back again',
      text: '**Push back a second time.** Go on only when it is back on your step. If it still cannot recover, you may stop there. The extra turns are an issue you log when you rate.',
      visual: at(8),
      more: RULES
    },
    {
      title: 'The last step',
      text: 'Ask for what the goal needs. Here, **the plan as a document**. **Don’t steer the chat toward the rubric**: you score it afterwards.',
      visual: at(9),
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Don’t leave it hanging',
      text: 'If the model’s last reply asks you something, **answer it and close naturally**. Only then can you stop.',
      visual: at(10, { rule: 'Never end while the model is waiting for your answer.' }),
      more: { label: 'Common errors', route: 'common-errors' }
    },
    {
      title: 'Goal: made, and closed',
      text: 'When the goal is a plan, a file or a draft, **ask for the real thing and check that the model made it**. The chat ends with nothing left open.',
      visual: at(11),
      more: RULES
    },
    {
      title: 'Before you stop: four checks',
      text: '**About the turns the task asks for, every step, the artifact made** if the goal needs one, **and no question left hanging**.',
      visual: at(11, {
        rule: 'Once the conversation is over, send nothing more.',
        done: [['About 8', 'turns, as the task suggests'], ['3 of 3', 'next steps covered'], ['Made', 'the artifact, if the goal needs one'], ['Closed', 'no question left unanswered']]
      }),
      callout: { kind: 'note', title: 'The Conversation Link', text: 'Only Muse gives one: send one last message asking for a shareable copy of the chat. It is not a turn: don’t count it or rate it. Agent Gemini and Dots have no share option: write N/A.' },
      more: { label: 'Getting the Conversation Link', route: 'g2-getting-the-conversation-link' }
    }
  ],
  next: { label: 'Record the conversation', route: 'record' }
};
