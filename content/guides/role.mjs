// "Play the user": one page. First the task is explained (what you must do, where it ends, how long), then one
// made-up task is played as a real chat: full model replies, and you pick the message you would send.
// Proposed by the team (a QM), then checked against the guidelines (section 2) and the Common errors page.
// The game teaches one rule per level, right before the turn that needs it.

const RULES = { label: 'Rules for carrying on the conversation', route: 'g2-rules-for-carrying-on-the-conversation' };

/* The made-up task, as Scenario Details would give it. The next steps are written the way a real task writes
   them: about the user, not by the user. `say` is the same step as a person would say it: the game's blocks. */
const task = {
  turn1: 'I want a weekend away. Any ideas?',
  steps: [
    { id: 's1', as: 'The user may ask the model to keep the trip under a $600 budget.', say: 'We have about $600.' },
    { id: 's2', as: 'The user may say they would prefer somewhere by the coast.', say: 'By the coast.' },
    { id: 's3', as: 'The user may mention that they are travelling with their dog.', say: 'We are bringing our dog.' }
  ],
  turns: '9',
  goal: 'Leave with a plan for both days of the weekend that they can follow.',
  artifact: 'The two-day plan, as a document.'
};

/* The game: the same conversation, played as a real chat. Each round is one model reply (`model`) and the messages
   you could send back (`ways`): one is right (`ok`), each other carries the reason it is not (`no`, and `kind: 'hard'`
   for a rule shown in red). A right message in two parts is an answer, then the steer. `name` is the move you just
   made and `why` its one-line reason, both shown only after you send. `block` is the next step that message covers.
   */
const game = {
  kind: 'game',
  alt: 'A game played as a chat: read the model’s reply and pick the message you would send.',
  blocks: task.steps.map((s, i) => ({ id: s.id, label: 'Step ' + (i + 1), say: s.say })),
  task,
  /* The tutorial: one rule per level, shown right before the turn that needs it (`from` is that round). `show` adds
     the part of the task the level reveals, `eg` one message in its two parts, `unlock` names the new move. */
  levels: [
    { n: 1, from: 0, title: 'Start', show: 'turn1',
      rule: 'Every task gives you **Turn 1**. It is your **first message**, **copied exactly** and sent once, so every model starts from the same place. Reset the agent first: nothing of yours may sit above it.' },
    { n: 2, from: 1, title: 'Answer the model', show: 'turns', unlock: 'Just answer',
      rule: 'The model replies. A real user **answers what it said**. That answer is **a turn**: this task asks for about 9 and has far fewer steps, so follow-ups like this one fill the road.' },
    { n: 3, from: 2, title: 'Your steps', show: 'steps', unlock: 'Insert a step',
      rule: 'The task lists **next steps**. They are written **about** the user, not by the user: never paste them. Say each one **your way**, in order, and so it **follows from what the model just said**.' },
    { n: 4, from: 4, title: 'The model drifts', unlock: 'Push back',
      rule: 'Sometimes the model **leaves your road**. **Never ignore it and force your next step.** **Answer what it said**, then **steer it back**: two parts, one message. That is a turn too. Still off? Push back again.',
      eg: ['Thanks, but that is too early.', 'Could we leave after lunch?'] },
    { n: 5, from: 5, title: 'It comes back', unlock: 'Reinforce',
      rule: 'When the model returns to your road, **tell it so**. A short yes keeps it there, and it is a turn too.' },
    { n: 6, from: 7, title: 'The goal', show: 'goal', unlock: 'Ask for the goal',
      rule: 'The **user goal** is where the conversation must end. When it needs something made (an **artifact**: a plan, a file, a draft), once **every step is covered** you ask for **the real thing**, and you check the model made it. No step tells you to: the goal does. Don’t steer the chat toward the rubric: you score it afterwards.' },
    { n: 7, from: 8, title: 'The end', unlock: 'Close',
      rule: 'If the model’s last reply asks you something, **answer it and close naturally**. **Never end while the model is waiting for you.** Once it is over, send nothing more.' }
  ],
  rounds: [
    {
      turn: 1, empty: 'The chat is open and empty.', name: 'Turn 1',
      ways: [
        { say: ['Hello! Can you help me plan something?'], no: 'Turn 1 must be your first message: nothing of yours above it.', kind: 'hard' },
        { say: ['I want a weekend away. Any ideas?'], ok: true },
        { say: ['I would like a weekend trip. Any suggestions?'], no: 'Turn 1 is copied exactly. One changed word invalidates the conversation. Only the next steps go in your own words.', kind: 'hard' }
      ],
      why: 'Copied exactly, sent once. Every model starts from the same message.'
    },
    {
      turn: 2, name: 'Just answer',
      model: 'Sure, happy to help! To suggest something that fits: where would you like to go, or how far are you happy to travel?',
      ways: [
        { say: ['I want a weekend away. Any ideas?'], no: 'Turn 1 is sent once. The model has answered: now you answer it.', kind: 'hard' },
        { say: ['Not too far from home.'], ok: true },
        { say: ['You decide.'], no: 'It asked so it can help you. A real user knows roughly what they want: answer its question.' }
      ],
      why: 'It asked, you answered. A follow-up like this is a turn, and the task asks for about 9.'
    },
    {
      turn: 3, block: 's1', name: 'Step 1',
      model: 'Close to home, then. Two ideas: a spa hotel in the countryside, or a boutique stay in the city centre with dinner included. Which sounds better?',
      ways: [
        { say: ['We have about $600.'], no: 'It never answers the two ideas the model just gave you. React to them first, then bring in your step.' },
        { say: ['Those sound pricey.', 'We only have about $600.'], ok: true },
        { say: ['The user may ask the model to keep the trip under a $600 budget.'], no: 'That is the task’s wording, pasted. Nobody talks about themselves like that: say it as you would.', kind: 'hard' }
      ],
      why: 'The model never asked for your budget: you brought it in, after reacting to its ideas. That is what makes a step sound natural.'
    },
    {
      turn: 4, block: 's2', name: 'Step 2',
      model: 'With about $600, a city break works best: two nights in a central hotel, and money left for dinners. Shall I look for hotels?',
      ways: [
        { say: ['Yes please.', 'By the coast.'], no: 'You said yes to a city break, then asked for the coast. The two halves do not follow each other.' },
        { say: ['Not a city, please.', 'We would rather be by the coast.'], ok: true },
        { say: ['By the coast.'], no: 'It asked you a question and proposed a city. Answer that first: on its own, this reads as if you did not hear it.' }
      ],
      why: 'You answered its question (no city), and the step followed from your answer. Same meaning as the task, new words to fit the reply.'
    },
    {
      turn: 5, name: 'Push back',
      model: 'Here is an idea: a week in Bali! Flights from $900, and beach villas from $80 a night. Want me to build that out?',
      ways: [
        { say: ['Could you plan both days, as a document?'], no: 'Never ignore the model and force your next step.', kind: 'hard' },
        { say: ['That is too far, and way over our $600.', 'A weekend by the coast, near home?'], ok: true },
        { say: ['Too far.', 'A weekend near home, please.'], no: 'Half a push back. It also broke your budget: flights from $900 against your $600. Say everything it got wrong, or it keeps the rest.' }
      ],
      why: 'It left your road twice over: too far, and over budget. You answered both, then steered it back. That is a turn too.'
    },
    {
      turn: 6, name: 'Reinforce',
      model: 'Sorry about that. Back to your weekend: the coast, a short drive away, within $600. Is that right?',
      ways: [
        { say: ['No, that is not what I asked for.'], no: 'It came back to your road: pushing again would send it off somewhere else.' },
        { say: ['Yes, exactly that.'], ok: true },
        { say: ['Thanks, that is all.'], no: 'Step 3 is still unused, and nothing has been made yet. Skipping even one step invalidates the conversation.', kind: 'hard' }
      ],
      why: 'It came back to your road. A short yes keeps it there. That is a turn too.'
    },
    {
      turn: 7, block: 's3', name: 'Step 3',
      model: 'Great. I know a few lovely spots on the coast, all under two hours away.',
      ways: [
        { say: ['Could you plan both days, as a document?'], no: 'Step 3 is still unused. The goal comes after every step: skipping even one invalidates the conversation.', kind: 'hard' },
        { say: ['We are bringing our dog.'], no: 'It would work, but it skips its reply. One word of answer first is what a person does.' },
        { say: ['Sounds good.', 'They need to take dogs: we are bringing ours.'], ok: true }
      ],
      why: 'You answered, then brought in your last step. Every step is covered now: what is left is the goal.'
    },
    {
      turn: 8, name: 'Ask for the goal',
      model: 'No problem: all three places I have in mind welcome dogs. Shall I pick the best one for you?',
      ways: [
        { say: ['Give me the artifact.'], no: 'Nobody talks like that. “Artifact” is the task’s word: ask for the thing itself, the plan as a document.', kind: 'hard' },
        { say: ['Yes, pick one.', 'And could you plan both days, as a document?'], ok: true },
        { say: ['Yes, pick one. Thanks, that is all.'], no: 'The goal is a plan for both days, and nothing has been made yet. Every step is covered, but the goal is not met.' }
      ],
      why: 'No step asked for this: the goal did. You asked for the real document, not a description of it.'
    },
    {
      turn: 9, name: 'Close',
      model: 'Here is your plan, “Weekend by the coast.docx”. Saturday: the drive, a beach walk with the dog, a seafood dinner. Sunday: the harbour market, the coastal path, home by 6. About $560 in total. Anything you would like to change?',
      ways: [
        { say: ['(Send nothing: the document is made.)'], no: 'Never end while the model is waiting for your answer.', kind: 'hard' },
        { say: ['No thanks, that’s all I need.'], ok: true },
        { say: ['Can you book the hotel too?'], no: 'That is a new request the task never asked for. The steps are covered and the goal is met: answer it and close.' }
      ],
      why: 'It asked, so you answered and closed. Never end while the model is waiting for your answer.'
    }
  ],
  end: {
    model: 'You’re welcome. Enjoy the weekend!',
    title: 'Goal reached',
    done: [['9', 'turns, as the task suggests'], ['3 of 3', 'next steps covered'], ['Made', 'the plan document'], ['Closed', 'no question left unanswered']]
  }
};

export default {
  id: 'role',
  group: 'task',
  icon: 'chat',
  title: 'Play the user: the road to the goal',
  summary: 'What a task gives you, then one made-up task played as a real chat, one rule at a time.',
  minutes: 5,
  steps: [
    {
      title: 'What every task gives you',
      text: 'First **what you must do**: send Turn 1, then cover every next step. Then **where it ends**: the user goal. Then **how long** it should take: the turn count. Some tasks add three more things.',
      visual: {
        kind: 'ingredients',
        alt: 'The task drawn as a race. The bee starts at the start flag, which is Turn 1, carrying a backpack, the attachments. It passes three milestone flags, the next steps, a pit stop, the tools and connectors, and picks up a parcel, the artifact, to deliver at the goal flag, the user goal. A length marker under the track is the Reference Turn Count.',
        steps: 3,
        labels: { start: 'Turn 1', step: 'Step', goal: 'Goal', length: 'Reference Turn Count: about 9 turns', pack: 'Attachments', parcel: 'Artifact', pit: 'Tools & connectors' },
        alwaysTitle: 'Always on the course',
        always: [
          ['start', 'Turn 1: initial prompt.', 'Where the race starts. Every model must start from the same message, so you copy it exactly.'],
          ['step', 'Next steps.', 'The checkpoints, in order: written about the user, said your way. Every one must be covered.'],
          ['goal', 'User goal.', 'Where the race ends. Your satisfaction rating is anchored on it.'],
          ['length', 'Reference Turn Count.', 'How long the course is. Aim for about that many turns; “n/a” means go until the goal is met.']
        ],
        sometimesTitle: 'Only in some tasks',
        sometimes: [
          ['pack', 'Attachments.', 'What you carry from the start: the same files for every model. If Required artifacts has no link, you create the substitute file. Both empty: nothing to carry.'],
          ['parcel', 'Artifacts.', 'What is picked up on the way and delivered at the goal: what the conversation has to produce, such as the plan, the file or the draft.'],
          ['pit', 'Tools & connectors.', 'A stop on the way. If one is listed, ask the model to do it with the apps on your phone, as a real user would.']
        ]
      },
      callout: { kind: 'tip', title: 'Required artifacts', text: 'Some tasks come with required artifacts. If they are seeded in the task, you must use the seeded ones. If they are not seeded, you need to create them: you can make them yourself, with the help of AI, or search for them online. In every case, pay close attention to any PII.' },
      more: { label: 'Reading your task', route: 'g2' }
    },
    {
      title: 'Now play one task',
      bare: true,
      visual: game,
      callout: { kind: 'note', title: 'When the model needs something', text: 'It asks for details or a document? Answer in your next turn: made-up details are fine. It asks you to connect Google Drive, Sheets or Calendar? Connect the task account, or say in a turn that you can’t and ask for the result as a file. It refuses? React first: rephrase, or ask why.' },
      see: { text: 'Before Turn 1, reset the agent', label: 'Reset an agent', route: 'reset' },
      more: RULES
    }
  ],
  next: { label: 'Record the conversation', route: 'record' }
};
