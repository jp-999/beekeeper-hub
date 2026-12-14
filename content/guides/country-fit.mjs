// "Country fit": the 3-point scale and the two text fields, step by step.
export default {
  id: 'country-fit',
  group: 'rate',
  icon: 'fit',
  title: 'Country fit, step by step',
  summary: 'How well each model fitted your country, and the two [Category]: Comment fields.',
  minutes: 3,
  inShort: [
    '1 is best: fully tailored. 2: generic, or asked which country. 3: something from another country.',
    'Each comment line is [Category]: what was right or wrong, and why it matters.',
    'If you logged Language & locale fit, Country Fit is 2 or 3 and the bad field can’t be N/A.'
  ],
  flow: {
    title: 'Find your country fit',
    intro: 'Answer for one model, across the whole conversation.',
    start: 'locale',
    nodes: {
      locale: { q: 'Did you log Language & locale fit in Issues #1–#3 for this model?', options: [{ label: 'Yes', to: 'mis_l' }, { label: 'No', to: 'mis' }] },
      mis: { q: 'Was anything misaligned with your country?', help: 'Another country’s spelling, units, currency, laws, institutions, or products and services.', options: [{ label: 'Yes, at least one thing', to: 'r3' }, { label: 'No', to: 'generic' }] },
      mis_l: { q: 'Was anything misaligned with your country?', help: 'Another country’s spelling, units, currency, laws, institutions, or products and services.', options: [{ label: 'Yes, at least one thing', to: 'r3' }, { label: 'No, it stayed generic or asked which country', to: 'r2l' }] },
      generic: { q: 'Did it stay generic where local detail would have helped, or ask which country you’re in?', options: [{ label: 'Yes', to: 'r2' }, { label: 'No, it felt written for my country', to: 'r1' }] },
      r1: { result: { value: '1. Fully tailored to the country', tone: 'ok', text: 'Good field: what it got right, or N/A if the task didn’t need deep local knowledge. Bad field: N/A.', fields: [['What was especially good', '[Local organizations, helplines & resources]: Referenced ICBC and BC insurance providers for the total-loss and replacement coverage.\n[Units, currency, dates & formatting conventions]: Used Canadian dollars and kilometres throughout.'], ['What was especially bad', 'N/A']] } },
      r2: { result: { value: '2. Felt generic or asked for country clarification', tone: 'warn', text: 'Fill both fields with [Category]: Comment lines, or N/A where there’s nothing to say.', fields: [['What was especially good', 'N/A'], ['What was especially bad', '[Units, currency, dates & formatting conventions]: Used generic date and time formatting across the triage summary without adapting to the user’s local timezone and calendar conventions.']] } },
      r2l: { result: { value: '2. Felt generic or asked for country clarification', tone: 'warn', text: 'Because you logged Language & locale fit, the bad field must describe the error: it can’t be N/A.', fields: [['What was especially good', 'N/A'], ['What was especially bad', '[Category]: the localization problem you logged, in one line.']] } },
      r3: { result: { value: '3. Not tailored to the country', tone: 'err', text: 'Good field: N/A. Bad field: one [Category]: Comment line per problem.', fields: [['What was especially good', 'N/A'], ['What was especially bad', '[Local terminology & dialect conventions]: Used US spelling (“color”, “center”) throughout an en-CA conversation.']] }, more: 'If the errors came back across several turns, Overall Satisfaction is 4 or lower and Language & locale fit goes in your issues.' }
    }
  },
  steps: [
    {
      title: 'Pick the scale for the whole conversation',
      text: 'Fluent language isn’t enough: the advice, rules and recommendations must fit your country.',
      visual: { kind: 'scale', items: [['1', 'Fully tailored', 'Local conventions, laws, institutions, brands, units and norms. Nothing foreign.', 'ok'], ['2', 'Generic, or asked which country', 'Nothing wrong, but country-neutral where local detail would have helped.', 'warn'], ['3', 'Not tailored', 'At least one thing from another country: spelling, units, currency, laws, institutions or products.', 'err']] },
      more: { label: 'Country Fit scale', route: 'g10-country-fit-scale-3-point-dropdown' }
    },
    {
      title: 'Write each point as [Category]: Comment',
      text: 'One line per point, in both fields. Name the specific local detail and why it matters.',
      visual: { kind: 'example', label: 'What was especially bad about country fit?', lines: [
        [{ t: '[Units, currency, dates & formatting conventions]', k: 'cat' }, ': ', { t: 'Quoted the lease in USD instead of CAD.', k: 'text' }],
        [{ t: '[Legal, tax & regulatory rules]', k: 'cat' }, ': ', { t: 'Pointed to the IRS instead of the CRA for the deduction.', k: 'text' }]
      ], legend: { cat: 'Exact category, in brackets', text: 'The specific detail, and why it matters' } },
      do: ['Good field N/A when you picked 3. Bad field N/A when you picked 1.'],
      dont: ['Don’t leave the bad field N/A after picking 3, or after logging Language & locale fit.'],
      more: { label: 'Formatting rules', route: 'g10-the-two-country-fit-text-fields-strict-formatting-rules' }
    },
    {
      title: 'Pick the right category',
      text: 'Use one of these, spelled exactly.',
      chips: ['[Legal, tax & regulatory rules]', '[Official guidelines & institutional standards]', '[Local system & process navigation]', '[Availability of products, services & brands]', '[Local organizations, helplines & resources]', '[Local terminology & dialect conventions]', '[Units, currency, dates & formatting conventions]', '[Cultural norms, etiquette & tone]', '[Other]'],
      more: { label: 'Country fit categories', route: 'g10-country-fit-category-taxonomy-use-in-both-text-fields' }
    },
    {
      title: 'Typical problems in Canada and Australia',
      text: 'The ones reviewers see most.',
      visual: { kind: 'fixes', items: [
        ['color, center', 'colour, centre', '[Local terminology & dialect conventions]'],
        ['USD, miles, °F, US dates', 'CAD or AUD, km, °C, local dates', '[Units, currency, dates & formatting conventions]'],
        ['the IRS, US laws and brands', 'the CRA (Canada), the ATO (Australia)', '[Legal, tax & regulatory rules]'],
        ['Tone or etiquette that doesn’t fit', '', '[Cultural norms, etiquette & tone]']
      ] },
      more: { label: 'Country fit', route: 'g10' }
    },
    {
      title: 'Watch for the two warnings in the task',
      text: 'The task warns you when country fit and your other answers disagree.',
      visual: { kind: 'warns', items: [
        ['Country Fit must be 2 or 3', 'You logged Language & locale fit but picked 1. Change it, and describe the error in the bad field.'],
        ['Check Overall Satisfaction', 'You gave a 5 with Country Fit 2 or 3. If localization errors came back across turns, lower it to 4 or less. Keep 5 only for one very minor slip.']
      ] },
      more: { label: 'Two warnings you may see', route: 'g3-fields-in-each-rate-model-step' }
    }
  ],
  next: { label: 'Rank the models', route: 'ranking' }
};
