// "Play the user": one made-up conversation, built up turn by turn. Proposed by the team (a QM),
// then checked against the guidelines (section 2) and the Common errors page.
// The first three steps explain the task's ingredients, the plan and the two-step (answer, then steer).
// Every later step draws the same story map at a later stage: `stage` says how many beats are shown,
// `rule` puts a hard rule above it in red. Beats: start (Turn 1), own (a message of yours that
// isn't a task step: a follow-up, a push back, the close), step (a task step), off (the model drifts).

const story = {
  kind: 'storymap',
  alt: 'A line of eight numbered turns ending at the goal. Once the model leaves the line and a push-back brings it back; when it is back on the line, a reinforce keeps it there.',
  beats: [
    { k: 'start', turn: 1, label: 'Turn 1', say: '“I want a weekend away. Any ideas?”', clip: true, at: 1 },
    { k: 'own', turn: 2, label: 'Follow-up', re: '“Sure! Where would you like to go?”', say: '“Not too far from home.”', at: 2 },
    { k: 'step', turn: 3, label: 'Step 1', re: '“Close to home, then. What’s your budget?”', say: '“We have about $600.”', at: 3 },
    { k: 'step', turn: 4, label: 'Step 2', re: '“Great. Mountains, city or coast?”', say: '“By the coast.”', at: 4 },
    { k: 'off', label: 'Drifts', say: '“How about a week in Bali?”', at: 5 },
    { k: 'own', turn: 5, label: 'Push back', planLabel: 'Follow-up', say: '“Too far. Somewhere nearby?”', at: 6 },
    { k: 'own', turn: 6, label: 'Reinforce', planLabel: 'Follow-up', re: '“Sorry. The coast, a short drive away?”', say: '“Yes, exactly that.”', at: 7 },
    { k: 'step', turn: 7, label: 'Step 3', re: '“Great. I know a few spots.”', say: '“Sounds good. Plan both days, as a document.”', at: 8 },
    { k: 'own', turn: 8, label: 'Close', re: '“Here is your plan document. Anything else?”', say: '“No thanks, that’s all I need.”', at: 9 }
  ],
  goal: { label: 'Goal', done: 'Goal ✓', say: '“You’re welcome. Enjoy the weekend!”', at: 10 },
  skip: { at: 5, from: 4, to: 7, label: 'Not a shortcut' }
};
const at = (stage, more) => ({ ...story, stage, ...more });
const RULES = { label: 'Rules for carrying on the conversation', route: 'g2-rules-for-carrying-on-the-conversation' };

export default {
  id: 'role',
  group: 'task',
  icon: 'chat',
  title: 'Play the user: the road to the goal',
  summary: 'First what the task gives you and why, then how to plan from it, then one made-up conversation, turn by turn.',
  minutes: 4,
  steps: [
    {
      title: 'First: the course, and why each thing is on it',
      text: 'Think of the task as **a race**. **Scenario Details** give you everything on the course: know what each thing is for before you plan anything.',
      visual: {
        kind: 'ingredients',
        alt: 'The task drawn as a race. The bee starts at the start flag, which is Turn 1, carrying a backpack, the attachments. It passes three milestone flags, the next steps, a pit stop, the tools and connectors, and picks up a parcel, the artifact, to deliver at the goal flag, the user goal. A length marker under the track is the Reference Turn Count.',
        steps: 3,
        labels: { start: 'Turn 1', step: 'Step', goal: 'Goal', length: 'Reference Turn Count: about 8 turns', pack: 'Attachments', parcel: 'Artifact', pit: 'Tools & connectors' },
        alwaysTitle: 'Always on the course',
        always: [
          ['start', 'Turn 1: initial prompt.', 'Where the race starts. Every model must start from the same message, so you copy it exactly.'],
          ['step', 'Next steps.', 'The checkpoints, in order. The road the original user took: each one must be covered, in your own words.'],
          ['length', 'Reference Turn Count.', 'How long the course is. Aim for about that many turns; “n/a” means go until the goal is met.'],
          ['goal', 'User goal.', 'Where the race ends. Your satisfaction rating is anchored on it.']
        ],
        sometimesTitle: 'Only in some tasks',
        sometimes: [
          ['pack', 'Attachments.', 'What you carry from the start: the same files for every model. If Required artifacts has no link, you create the substitute file. Both empty: nothing to carry.'],
          ['parcel', 'Artifacts.', 'What is picked up on the way and delivered at the goal: what the conversation has to produce, such as the plan, the file or the draft.'],
          ['pit', 'Tools & connectors.', 'A stop on the way. If one is listed, ask the model to do it with the apps on your phone, as a real user would.']
        ]
      },
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Then: plan your script from them',
      text: 'Lay the ingredients out as a road **before you record**, so you never have to stop and think on camera.',
      visual: { ...story, stage: 0, plan: true, alt: 'The road you plan: Turn 1 at the start, the three next steps along it, follow-ups between them to reach about eight turns, a close, and the goal at the end.' },
      plain: [
        ['Turn 1', 'goes first, exactly as written.'],
        ['The next steps', 'go along the road, in order. One step can take several turns.'],
        ['Follow-ups', 'fill the gaps: the turn count tells you about how many.'],
        ['The goal', 'is the end: know what must be made (a plan, a file, a draft) before you start.']
      ],
      more: RULES
    },
    {
      title: 'The two-step: answer first, then steer',
      text: 'Every message you send has **two parts**. First **answer the model**. Then **steer**: push back, reinforce, or insert your next step.',
      visual: {
        kind: 'twostep',
        alt: 'One message in two parts: first the answer to the model, then the steer. Off track: answer, then push back. On track: reinforce, then insert the step. Asked something: the answer is the step.',
        rows: [
          ['The model is off track', '“Too far.”', 'Push back', '“Somewhere nearby?”'],
          ['The model is on track', '“Yes, exactly that.”', 'Reinforce, then insert the step', '“Plan both days, as a document.”'],
          ['The model asks you something', '“We have about $600.”', '', 'The answer is the step: nothing more to add.']
        ]
      },
      plain: [
        ['1 · Answer', 'what the model said: refuse it, give the information it asked for, or say it is not relevant.'],
        ['2 · Steer', 'push back when it is off track, reinforce when it is on track, insert your next step when it is time.'],
        ['Never', 'skip part 1 and force your next step.']
      ],
      more: RULES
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
      two: { a: ['Answer', '“Not too far from home.”'] },
      text: 'This task has 3 steps but asks for about **8 turns**, so you add **follow-ups a real user would ask**.',
      visual: at(2),
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Now the task’s first step',
      two: { a: ['Answer, and it is Step 1', '“We have about $600.”'] },
      text: 'Say it **in your own words**, in the task’s language, as a user in your country would.',
      visual: at(3),
      callout: { kind: 'tip', title: 'Your locale’s spelling', text: 'Write every turn in it, even when you reuse the task card’s wording: “colour”, “labour”, “defence” in the UK, Canada and Australia.' },
      more: RULES
    },
    {
      title: 'Then the next step',
      two: { a: ['Answer, and it is Step 2', '“By the coast.”'] },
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
      title: 'Push back: guide it back',
      two: { a: ['Answer', '“Too far.”'], s: ['Push back', '“Somewhere nearby?”'] },
      text: 'Answer what it said and **steer it back naturally**. That is a turn too. Still off? Push back again. If it cannot recover, you may stop there: the extra turns are an issue you log when you rate.',
      visual: at(6),
      more: RULES
    },
    {
      title: 'Reinforce: it is back on track',
      two: { a: ['Reinforce', '“Yes, exactly that.”'] },
      text: 'The model comes back to your road. **Tell it so**: a short yes keeps it there. That is a turn too.',
      visual: at(7),
      more: RULES
    },
    {
      title: 'The last step',
      two: { a: ['Answer', '“Sounds good.”'], s: ['Insert the step', '“Plan both days, as a document.”'] },
      text: 'Answer, then ask for what the goal needs. Here, **the plan as a document**. **Don’t steer the chat toward the rubric**: you score it afterwards.',
      visual: at(8),
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Don’t leave it hanging',
      two: { a: ['Answer, and close', '“No thanks, that’s all I need.”'] },
      text: 'If the model’s last reply asks you something, **answer it and close naturally**. Only then can you stop.',
      visual: at(9, { rule: 'Never end while the model is waiting for your answer.' }),
      more: { label: 'Common errors', route: 'common-errors' }
    },
    {
      title: 'Goal: made, and closed',
      text: 'When the goal is a plan, a file or a draft, **ask for the real thing and check that the model made it**. The chat ends with nothing left open.',
      visual: at(10),
      more: RULES
    },
    {
      title: 'Before you stop: four checks',
      text: '**About the turns the task asks for, every step, the artifact made** if the goal needs one, **and no question left hanging**.',
      visual: at(10, {
        rule: 'Once the conversation is over, send nothing more.',
        done: [['About 8', 'turns, as the task suggests'], ['3 of 3', 'next steps covered'], ['Made', 'the artifact, if the goal needs one'], ['Closed', 'no question left unanswered']]
      }),
      callout: { kind: 'note', title: 'The Conversation Link', text: 'Only Muse gives one: send one last message asking for a shareable copy of the chat. It is not a turn: don’t count it or rate it. Agent Gemini and Dots have no share option: write N/A.' },
      more: { label: 'Getting the Conversation Link', route: 'g2-getting-the-conversation-link' }
    }
  ],
  next: { label: 'Record the conversation', route: 'record' }
};
