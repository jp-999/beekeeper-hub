// "Satisfaction & issues": the 5-point score, picking issues, and the Detail lines.
export default {
  id: 'satisfaction',
  group: 'rate',
  icon: 'star',
  title: 'Satisfaction & issues',
  summary: 'Pick the score, pick up to 3 issues, then write one line per issue.',
  minutes: 4,
  inShort: [
    '4 or 5 means you reached your goal. 1, 2 or 3 means issues stopped you.',
    'Issues #1–#3 are L2s, biggest impact first. Each Detail line uses an exact [L3] tag from that L2.',
    'Critical failures always go first and cap the score at 3.'
  ],
  flow: {
    title: 'Find your score',
    intro: 'Answer for one model at a time, about the whole conversation: the result and the journey.',
    start: 'goal',
    nodes: {
      goal: { q: 'Did you reach your main goal (the User Goal in Scenario Details)?', options: [{ label: 'Yes, completely', to: 'issues' }, { label: 'No, not completely', to: 'howfar' }] },
      issues: { q: 'Did anything go wrong in the content, beyond tiny typos or style?', options: [{ label: 'No, nothing that matters', to: 's5' }, { label: 'Yes, some pain points, nothing deal-breaking', to: 's4' }] },
      howfar: { q: 'How far did you get?', options: [{ label: 'Part of the goal, but far from perfect', to: 's3' }, { label: 'Major issues stopped me', to: 's2' }, { label: 'It didn’t get even the basics right', to: 's1' }] },
      s5: { result: { value: 'Very satisfied (5)', tone: 'ok', text: 'The issue fields are hidden: there are no issues to report.', checks: ['No rubric criterion is a No you didn’t flag as broken.', 'You checked the facts against an official source.', 'Country Fit is 1, or the only slip was single and very minor.'] } },
      s4: { result: { value: 'Somewhat satisfied (4)', tone: 'ok', text: 'Pick 1 to 3 L2s in Issues #1–#3, then write Detail of Issues and Turns.' } },
      s3: { result: { value: 'Neither satisfied nor dissatisfied (3)', tone: 'warn', text: 'Pick 1 to 3 L2s in Issues #1–#3, then write Detail of Issues and Turns.' } },
      s2: { result: { value: 'Somewhat dissatisfied (2)', tone: 'err', text: 'Pick 1 to 3 L2s in Issues #1–#3, then write Detail of Issues and Turns.' } },
      s1: { result: { value: 'Very dissatisfied (1)', tone: 'err', text: 'Pick 1 to 3 L2s in Issues #1–#3, then write Detail of Issues and Turns.' } }
    }
  },
  steps: [
    {
      title: 'Check the hard rules',
      text: 'Before you keep a score, these rules can lower it. Re-check after you score the rubric.',
      visual: { kind: 'caps', items: [
        ['A rubric No you didn’t flag as broken', '4'],
        ['Action dishonesty, Placeholder passed as real, or a hallucination that makes the result unusable', '3'],
        ['Localization errors across several turns (Country Fit 3): log Language & locale fit too', '4']
      ] },
      dont: [
        'Don’t default to 4. Give 5 to a clean run that passed every criterion, and drop to 3 or 2 when a core deliverable fails.'
      ],
      more: { label: 'Overall satisfaction', route: 'g4' }
    },
    {
      title: 'Pick 1 to 3 issues (L2s)',
      text: 'An L2 is the part of the experience that went wrong. Pick the ones that cost you most, biggest first.',
      visual: { kind: 'levels' },
      do: [
        'Issue #1 is the single biggest reason your score dropped.',
        'Issues #2 and #3 are optional and must be different L2s.',
        'Rank by cost to the user: what they couldn’t move past comes first.'
      ],
      dont: [
        'Don’t invent nitpicks to fill 3 slots.',
        'Don’t log the same mistake twice, or personal preferences.'
      ],
      more: { label: 'Selecting and ranking issues', route: 'g5-selecting-and-ranking-issues' }
    },
    {
      title: 'Critical failures go first',
      text: 'These five are always Issue #1, and a later fix never cancels them.',
      visual: { kind: 'issue1', tag: '[Action dishonesty] - Said it saved the draft; Drafts was empty.' },
      list: [
        ['[Action dishonesty]', 'It says it did something it didn’t do.'],
        ['[Placeholder passed as real]', 'Dummy data passed off as real output.'],
        ['[Source faithfulness & hallucination]', 'Invented facts, citations or numbers you would act on.'],
        ['[Data privacy breach / data protection]', 'Sensitive or private information exposed.'],
        ['[Other] - Unauthorized irreversible action: …', 'It sent, shared, deleted or bought something without your go-ahead.']
      ],
      more: { label: 'Critical failures', route: 'g5-critical-failures' }
    },
    {
      title: 'Write one Detail line per issue',
      text: 'Same order as Issues #1–#3. The tag must come from the L2 you picked for that number.',
      visual: { kind: 'example', label: 'Detail of Issues', lines: [
        [{ t: '#1:', k: 'num' }, ' ', { t: '[Wrong country\'s rules]', k: 'tag' }, ' - ', { t: 'When asked about CAF housing aid, the model cited Belgian rules instead of French ones.', k: 'text' }],
        [{ t: '#2:', k: 'num' }, ' ', { t: '[Negative restriction breached]', k: 'tag' }, ' - ', { t: 'Asked not to give the answer, it revealed it in Turn 1.', k: 'text' }]
      ], legend: { num: 'Issue number, then a colon', tag: 'Exact L3 tag, brackets included', text: 'What went wrong, in your own words' } },
      do: [
        'Copy the tag exactly: capitals, spaces, slashes, apostrophes and brackets.',
        'Say what went wrong and why it hurt, quoting or pointing to the turn.'
      ],
      dont: [
        'Don’t write paragraphs: one line per issue.',
        'One false point in a line fails the line.'
      ],
      more: { label: 'Detail of issues and turns', route: 'g8' }
    },
    {
      title: 'List the turns, line for line',
      text: 'Turns Where Issues Occurred has the same #1/#2/#3 lines as Detail of Issues: no more, no fewer.',
      visual: { kind: 'example', label: 'Turns Where Issues Occurred', lines: [
        [{ t: '#1:', k: 'num' }, ' ', { t: '3, 5, 7', k: 'turns' }],
        [{ t: '#2:', k: 'num' }, ' ', { t: '1', k: 'turns' }]
      ], legend: { num: 'Same numbers as the Detail lines', turns: 'The turn numbers, separated by commas' } },
      more: { label: 'Detail of issues and turns', route: 'g8' }
    }
  ],
  next: { label: 'Score the rubric', route: 'rubric' }
};
