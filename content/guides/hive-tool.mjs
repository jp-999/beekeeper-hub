// "Hive Tool": how to use it, step by step. Screenshots live in media/hive-tool/.
export default {
  id: 'hive-tool',
  group: 'check',
  icon: 'hive',
  title: 'Hive Tool, step by step',
  summary: 'Build every field in the exact format and check your task before you submit.',
  minutes: 3,
  inShort: [
    'Step by step mode walks you through the task one model at a time, and tells you pass or fail, why, and what to fix.',
    'Paste to check: paste what you already wrote and get an instant pass or fail.',
    'Private: everything stays in your browser. It never writes your reasoning for you.'
  ],
  steps: [
    {
      title: 'Open it and pick your task',
      text: 'Choose Beekeeper at the top, then your task type: Canada or Australia (three models and a ranking) or the UK (two models and an SxS).',
      visual: { kind: 'image', src: 'media/hive-tool/1-choose.webp', alt: 'Hive Tool’s first step: choosing Beekeeper and the task type' },
      tip: 'First time? The tour (the ? button at the top) shows you around in a minute.'
    },
    {
      title: 'Rate each model, one at a time',
      text: 'For each model: pick Overall Satisfaction, find each L3 tag by describing the problem in your own words, then write what went wrong and the turns.',
      visual: { kind: 'image', src: 'media/hive-tool/2-rate.webp', alt: 'Rating one model in Step by step: satisfaction, issues and the Detail lines' },
      do: ['Type the problem in plain words (“it said it saved the draft but didn’t”) to find the exact tag.']
    },
    {
      title: 'See pass or fail at every step',
      text: 'Each step ends with a check: a green pass, or the exact things to fix and why.',
      visual: { kind: 'image', src: 'media/hive-tool/3-check.webp', alt: 'A step’s check: what is left to fix, and why' },
      do: ['Use the one-click fixes for format slips: numbering, spacing, brackets and exact names. You can undo them.'],
      dont: ['Fixes never touch your wording: the reasons stay yours.']
    },
    {
      title: 'Rubric, then ranking or SxS',
      text: 'Score each criterion for every model, then rank them, or give the SxS for a UK task. It walks the tie-breakers and the guardrail with you.',
      visual: { kind: 'image', src: 'media/hive-tool/4-rank.webp', alt: 'The ranking step with the tie-breakers and the guardrail' }
    },
    {
      title: 'Read the result, then copy into the task',
      text: 'The last step shows the whole task: ready to submit, or what’s left to fix, with a button back to each step. Then copy each field into the task.',
      visual: { kind: 'image', src: 'media/hive-tool/5-result.webp', alt: 'The final result: every model and the ranking, pass or fail' }
    },
    {
      title: 'Already wrote it? Paste to check',
      text: 'Paste or type what you wrote, field by field. Each mistake is underlined where it is, and the summary says pass or fail.',
      visual: { kind: 'image', src: 'media/hive-tool/6-paste.webp', alt: 'Paste to check: what you wrote, with the mistakes underlined' },
      do: ['Hover over an underline, or put the cursor on it, to read what’s wrong.']
    }
  ],
  video: 'hive-tool',
  next: { label: 'Run the pre-submission checklist', route: 'checklist' }
};
