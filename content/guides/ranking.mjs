// "Ranking & SxS": ranking the three models (CA and AU) and the side-by-side (UK).
export default {
  id: 'ranking',
  group: 'rate',
  icon: 'ranking',
  title: 'Ranking & SxS',
  summary: 'Rank the three models (Canada, Australia), or give the side-by-side (UK).',
  minutes: 3,
  inShort: [
    'Rank by Overall Satisfaction. A lower score never ranks above a higher one.',
    'Ties: Outcome, then Trust, then Effort & Trajectory, then Communication, Country Fit & Polish.',
    'UK tasks have no ranking: pick one of five SxS options, then write the rationale.'
  ],
  steps: [
    {
      title: 'Order by Overall Satisfaction',
      text: 'The Overall Model Ranking step comes last, after every model is rated and the rubric is scored. Highest score is #1.',
      visual: { kind: 'podium', caption: 'Example: Overall Satisfaction 5, 4 and 2', items: [
        { name: 'Dots', tone: 'green', score: 4, place: 2 },
        { name: 'Agent Gemini', tone: 'blue', score: 5, place: 1 },
        { name: 'Muse', tone: 'gold', score: 2, place: 3 }
      ] },
      dont: ['Don’t let length or run order decide.'],
      more: { label: 'Ranking the three models', route: 'g11' }
    },
    {
      title: 'Break ties in order',
      text: 'Only for models with the same score. Stop at the first rule that separates them, and select it in Tie-breaker used.',
      visual: { kind: 'ladder', items: [
        ['Compare Overall Satisfaction', 'Different scores: Tie-breaker used is “No tie”.'],
        ['1. Outcome (Core Rubric Criteria)', 'More rubric Yes wins (3/3 beats 2/3). Don’t count a No you flagged as broken.'],
        ['2. Trust (Factuality, Grounding & Safety)', 'Fewer or less severe factual, grounding or safety errors wins.'],
        ['3. Effort & Trajectory', 'Fewer corrections, re-prompts and pushback wins.'],
        ['4. Communication, Country Fit & Polish', 'Clearer communication, better country fit, language, tone and formatting wins.']
      ], last: ['Still tied', 'Rank the one you would rather keep using. Select 4 in Tie-breaker used and explain it in the justification.'] },
      more: { label: 'Tie-breakers', route: 'g11' }
    },
    {
      title: 'Check the rubric guardrail',
      text: 'Never rank a model that passed fewer rubric criteria above one that passed more, unless one exception applies.',
      visual: { kind: 'guardrail', models: [
        { name: 'Agent Gemini', tone: 'blue', rubric: ['Yes', 'Yes', 'Yes'] },
        { name: 'Muse', tone: 'gold', rubric: ['Yes', 'No', 'Yes'] }
      ], ok: 'Agent Gemini above Muse', no: 'Muse above Agent Gemini: only if (a), (b) or (c) applies' },
      list: [
        ['(a)', 'The higher-rubric model made a severe Trust or Factuality error outside the rubric.'],
        ['(b)', 'It needed heavy multi-turn pushback, while the other missed only minor polish.'],
        ['(c)', 'The missed criterion is flagged as broken.']
      ],
      callout: { kind: 'tip', title: 'Scores forcing an inversion?', text: 'Re-check them first: a rubric No usually means that model’s score is too high. Keep an inversion only if an exception applies, select it in Rubric guardrail and explain it.' },
      more: { label: 'Rubric guardrail', route: 'g11' }
    },
    {
      title: 'Write the justification: 3 to 5 sentences',
      text: 'Name all three places, both boundaries, the turns, and what the difference meant for the user.',
      do: [
        'Why #1 beat #2, and why #2 beat #3.',
        'The turns where the decisive differences happened (T1, T3…).',
        'If you used a tie-breaker: the tied models and the rule that decided.'
      ],
      good: 'Model A (Agent Gemini) is best (1st), Model C (Dots) is middle (2nd), and Model B (Muse) is worst (3rd). Both A and C satisfied all three rubric criteria, but A got the reconciliation and risk levels right on the first pass (T1) and left a clean unsent draft (T3), whereas C only added C-107 after user pushback in T2, so Effort & Trajectory decided between them. B ranks last because it flagged C-105 as high risk, contradicting the source file, and kept the wrong flag after correction (T2–T3), failing Criterion #3.',
      bad: 'Model A was the most accurate and helpful. Model C was in the middle with a few small issues, and Model B had the most errors.',
      more: { label: 'Writing the Ranking Justification', route: 'g11-writing-the-ranking-justification-3-5-sentences' }
    },
    {
      title: 'UK tasks: the SxS instead',
      text: 'UK tasks compare two models, Agent Gemini and Muse. Pick one of five, then write the SxS Rationale.',
      visual: { kind: 'sxs', items: ['Agent Gemini is much better', 'Agent Gemini is somewhat better', 'About the same', 'Muse is somewhat better', 'Muse is much better'] },
      do: ['In the rationale, say which model you preferred and why, with the issues and the turns where the difference showed.', 'Base it on your Overall Satisfaction and the rubric.'],
      dont: ['Don’t let length or run order decide.'],
      more: { label: 'UK tasks', route: 'g1-uk-tasks-agent-gemini-vs-muse-new-task-type' }
    }
  ],
  next: { label: 'Check it with Hive Tool', route: 'hive-tool' }
};
