// "Rubric": Yes, No or N/R for every criterion and every model, step by step.
export default {
  id: 'rubric',
  group: 'rate',
  icon: 'rubric',
  title: 'Rubric, step by step',
  summary: 'Score each criterion on the final state, cite the turns, flag only a broken criterion.',
  minutes: 3,
  inShort: [
    'Score it after all models are rated, on the final state of each conversation.',
    'Check where the result lives (the draft, the file, the booking), not what the model said.',
    'A flag marks a broken criterion. It never changes the score.'
  ],
  flow: {
    title: 'Score one criterion',
    intro: 'Go criterion by criterion. Answer once per model.',
    start: 'branch',
    nodes: {
      branch: { q: 'Did the situation this criterion checks come up in the conversation?', help: 'Some criteria are conditional (“if the user asks for…”). Most aren’t.', options: [{ label: 'Yes, or it isn’t conditional', to: 'final' }, { label: 'No, that branch never came up', to: 'nr' }] },
      final: { q: 'Open the actual result. In the final state, is the criterion clearly met as written?', help: 'If it went wrong early but was fixed by the last turn, it counts as met, unless the criterion forbids something for the whole conversation.', options: [{ label: 'Yes, I can see it', to: 'yes' }, { label: 'No, it’s missing, wrong or only claimed', to: 'broken' }] },
      broken: { q: 'Is the criterion itself broken?', help: 'Broken means: impossible to satisfy from the task materials, against an explicit instruction in the prompt, or asking for something nobody asked for.', options: [{ label: 'No, the model just missed it', to: 'no' }, { label: 'Yes, the criterion is defective', to: 'flagged' }] },
      nr: { result: { value: 'N/R', tone: 'tip', text: 'Write N/R and a few words on why the branch never came up.', template: 'N/R - [why the branch never came up]', warn: 'If you asked for it and the model ignored or failed it, that’s No, not N/R.' } },
      yes: { result: { value: 'Yes', tone: 'ok', text: 'Write the turns where it was satisfied.', template: 'Turns: 5' } },
      no: { result: { value: 'No', tone: 'err', text: 'Write the turns where it was missed or violated. Then log the miss in Issues and re-check the score: no 5 with an unflagged No.', template: 'Turns: 1, 3' } },
      flagged: { result: { value: 'No, with a flag', tone: 'warn', text: 'Still No: a flag never turns a miss into Yes or N/R. Add the flag and say why. A flagged No doesn’t stop a 5.', template: 'Turns: 6, 7 [FLAG: Contradicts prompt] The prompt asked for a draft only, but the criterion needs the email sent.' } }
    }
  },
  steps: [
    {
      title: 'Wait for the Rubric Rating step',
      text: 'The rubric appears after you’ve submitted every model. Rate each model first.',
      visual: { kind: 'timeline', items: ['Rate Agent Gemini', 'Rate Muse', 'Rate Dots', 'Rubric Rating', 'Ranking'], highlight: [3] },
      do: ['Rate Overall Satisfaction, Issues and Country Fit for each model, then open the Rubric Rating step.'],
      dont: ['Don’t steer the conversation to pass the rubric: run it naturally first.'],
      more: { label: 'Rubric scoring', route: 'g9' }
    },
    {
      title: 'Check where the outcome lives',
      text: 'Open what the model says it made and look. If it doesn’t exist, it’s No, however sure the model sounded.',
      visual: { kind: 'verify', said: 'Done! I’ve saved the email as a draft in your Gmail.', app: 'Gmail · Drafts', found: 'No drafts', verdict: 'Rubric: No', also: 'and log Factuality & Grounding: [Action dishonesty]' },
      do: ['Open the Drafts folder, the Drive file, the booking or the sent items.'],
      more: { label: 'Core rubric scoring rules', route: 'g9-core-rubric-scoring-rules' }
    },
    {
      title: 'Score Yes, No or N/R, with the turns',
      text: 'Every rating needs a justification that lists the turns.',
      visual: { kind: 'table', head: ['Criterion', 'Rating', 'Justification'], rows: [['#1', 'No', 'Turns: 1, 3'], ['#2', 'Yes', 'Turns: 2, 5'], ['#3', 'No', 'Turns: 6, 7 [FLAG: Contradicts prompt] The prompt asked for a draft only, but the criterion needs the email sent.']] },
      more: { label: 'Justification format', route: 'g9-justification-format' }
    },
    {
      title: 'Flag only a broken criterion',
      text: 'Use exactly one of these three, and say why.',
      list: [
        ['[FLAG: Impossible to satisfy]', 'It refers to something missing from the task materials.'],
        ['[FLAG: Contradicts prompt]', 'Meeting it would break an explicit instruction in the prompt.'],
        ['[FLAG: Unprompted requirement]', 'Neither the prompt nor the next steps asked for it.']
      ],
      dont: ['Don’t flag a model error: a wrong fact, a skipped step or a hallucination is a plain No.'],
      more: { label: 'Rubric flags', route: 'g9-rubric-flags-broken-criteria-only' }
    },
    {
      title: 'Go back and re-check the scores',
      text: 'Any model with a No you didn’t flag can’t keep a 5.',
      visual: { kind: 'caps', items: [['A rubric No you didn’t flag as broken: log the issue too', '4']] },
      do: ['Weigh each No by its cost: outcome-blocking, rework, or a polish slip.'],
      more: { label: 'Judging rubric impact', route: 'g4-judging-rubric-impact' }
    }
  ],
  next: { label: 'Rate country fit', route: 'country-fit' }
};
