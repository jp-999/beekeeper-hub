// "Ask the QM team": how a contributor reports a Beekeeper problem through the support form.
// Contributor guidance only. `q`, `hint` and `options` are the form's own wording, quoted exactly;
// `tip` is the hub's advice. The screenshots in media/ask/ are the real form.
const shot = (name, w, h, caption, alt) => ({ src: `media/ask/${name}.webp`, w, h, caption, alt });

export default {
  id: 'ask',
  title: 'Ask the QM team',
  summary: 'A Beekeeper problem the hub doesn’t solve, or a feedback dispute? Report it in the support form, and a QM will DM you on the Outlier Community.',
  formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfYu3n2uqVEV6b4ev-2yfLgqFAjzPxu8y4i0NQ-cXuBiV2i9Q/viewform',
  cta: 'Open the support form',
  ctaNote: 'The form opens in a new tab.',

  when: {
    id: 'ask-when',
    title: 'When to use it',
    text: 'Use the form to escalate any Beekeeper problem you couldn’t solve, **feedback disputes included**. A QM will DM you on the Outlier Community with a solution or next steps.',
    rules: [
      { icon: 'search', text: '**Check the hub first.** Press **/** on any page to search it: many answers are already here.' },
      { icon: 'list', text: '**One report per issue.** Two problems? Send two reports.' },
      { icon: 'chat', text: '**Follow up in the same DM.** Reply to the QM there instead of sending the form again.' },
      { icon: 'alert', text: '**Keep IDs out of public channels.** Your Outlier ID and task IDs go in the form, never in a public chat or thread.' }
    ]
  },

  steps: [
    {
      id: 'ask-details',
      title: 'Your details',
      fields: [
        { q: 'Outlier Community username (Discourse)', hint: 'As it shows on community.outlier.ai, for example @jane.doe. We reply to you there.', tip: 'Check it before you submit: it’s where the QM’s DM goes.' },
        { q: 'Outlier ID', hint: 'From your profile on app.outlier.ai.' },
        { q: 'Locale', options: ['Canada', 'Australia', 'United Kingdom'] }
      ],
      shot: shot('01-contact', 660, 352, 'Your username and Outlier ID',
        'The support form’s first questions: “Outlier Community username (Discourse)”, with the hint “As it shows on community.outlier.ai, for example @jane.doe. We reply to you there.”, and “Outlier ID”, with the hint “From your profile on app.outlier.ai.”')
    },
    {
      id: 'ask-phone',
      title: 'Your phone',
      fields: [
        { q: 'Phone', options: ['iPhone (iOS)', 'Android'] },
        { q: 'Phone model and system version', hint: 'For example: iPhone 15, iOS 18.2 · Pixel 8, Android 15' },
        { q: 'Is it stopping you from working right now?', options: ["Yes, I can't go on", 'No, I can keep working'] }
      ],
      shot: shot('03-device', 660, 542, 'Your phone, and whether you can keep working',
        'The support form’s phone questions: “Phone”, with the choices iPhone (iOS) and Android; “Phone model and system version”, with the example “iPhone 15, iOS 18.2 · Pixel 8, Android 15”; and “Is it stopping you from working right now?”, with the choices “Yes, I can’t go on” and “No, I can keep working”.')
    },
    {
      id: 'ask-report',
      title: 'Screenshots, and what it’s about',
      fields: [
        { q: 'Screenshots (optional)', hint: 'Add up to 5 screenshots (10 MB each). Crop or blur names, email addresses, notifications and login details first. You can also paste a link in the next section.', tip: 'Hide names, email addresses, notifications, passwords and any other personal data before you upload.' },
        { q: 'What is it about?', options: ["A task I'm working on", 'Something else: my account, access, payments or tools'], tip: 'Your answer opens one of the two routes below.' }
      ],
      shot: shot('02-report', 660, 404, 'Screenshots, and the two routes',
        'The support form’s “Screenshots (optional)” question, with an Add file button for up to 5 images of up to 10 MB each, then “What is it about?”, with two choices: “A task I’m working on” and “Something else: my account, access, payments or tools”.')
    }
  ],

  routes: [
    {
      id: 'ask-task',
      label: 'Route 1',
      title: "A task I'm working on",
      lead: 'For a problem with one specific task, feedback disputes included.',
      parts: [
        {
          fields: [
            { q: 'Task ID', hint: 'The ID of the task, from the task page.' },
            { q: 'Where in the task?', tip: 'Pick the step your problem is about. For feedback or a send-back, pick “Task feedback or a send-back”.' },
            { q: 'Which model?', options: ['Agent Gemini', 'Muse', 'Dots', 'All of them, or none'] }
          ],
          shot: shot('04-task', 660, 732, 'The task, its step and the model',
            'The support form’s “A task problem” section, “Tell us about the task.”: “Task ID”, with the hint “The ID of the task, from the task page.”, “Where in the task?” as a drop-down, and “Which model?”, with the choices Agent Gemini, Muse, Dots and “All of them, or none”.')
        },
        {
          fields: [
            { q: "What's the problem?", hint: 'What happened, what you expected, and what you tried.' },
            { q: 'Where did you look before asking?', options: ['The Beekeeper Hub', 'The guidelines', 'Hive Tool', 'The Outlier Community', "I didn't look yet"] }
          ],
          shot: shot('05-description', 660, 482, 'What happened, and where you looked',
            'The support form’s “What’s the problem?” question, with the hint “What happened, what you expected, and what you tried.”, and “Where did you look before asking?”, with checkboxes for The Beekeeper Hub, The guidelines, Hive Tool, The Outlier Community and “I didn’t look yet”.')
        }
      ],
      dispute: 'Pick **Task feedback or a send-back**. Then, in **What\'s the problem?**, name the affected turn and the exact discrepancy: what the feedback says, and what the conversation shows.',
      examples: [
        {
          title: 'Example: a task problem',
          lines: [
            ['Which model?', 'Muse'],
            ["What's the problem?", 'Muse stopped replying after Turn 4, so I couldn’t reach the user goal. I expected a reply to my next step. I closed and reopened the app and waited 10 minutes. I checked Troubleshooting in the hub.']
          ]
        },
        {
          title: 'Example: a feedback dispute',
          lines: [
            ['Where in the task?', 'Task feedback or a send-back'],
            ["What's the problem?", 'The feedback says Dots ignored my budget in Turn 3. In Turn 3, Dots kept every option under $100 and gave the total, $92, so I think that issue doesn’t apply. It shows in my recording at 04:12.']
          ]
        }
      ]
    },
    {
      id: 'ask-other',
      label: 'Route 2',
      title: 'Something else: my account, access, payments or tools',
      lead: 'For problems outside one task: tasks you can’t see, account or app access, payments, or a problem with the hub or Hive Tool.',
      parts: [
        {
          fields: [
            { q: 'What kind of problem?', options: ['I was disabled or removed', "I can't see or open tasks", 'Payments or earnings', 'Demo account or model app access (Agent Gemini, Muse, Dots)', 'The hub or Hive Tool', 'Something else'] },
            { q: 'Describe the problem', hint: 'What happened, and any message you saw.', tip: 'Copy the exact error text, and say when it started if you know.' }
          ],
          shot: shot('06-access', 660, 647, 'The kind of problem, and what happened',
            'The support form’s “Account, access or tools” section, “Tell us what is happening.”: “What kind of problem?”, with six choices from “I was disabled or removed” to “Something else”, and “Describe the problem”, with the hint “What happened, and any message you saw.”')
        }
      ],
      examples: [
        {
          title: 'Example',
          lines: [
            ['What kind of problem?', 'Demo account or model app access (Agent Gemini, Muse, Dots)'],
            ['Describe the problem', 'Since this morning, Muse won’t sign me in with my demo account. It says “Something went wrong. Try again later.” I tried twice and restarted my phone.']
          ]
        }
      ]
    }
  ],

  after: {
    id: 'ask-after',
    title: 'Before you send it, and after',
    items: [
      { icon: 'ok', text: '**Check your username** against your Outlier Community profile. With a typo, the DM can’t reach you.' },
      { icon: 'chat', text: '**Watch your Outlier Community DMs.** A QM will reply there with a solution or next steps.' },
      { icon: 'redo', text: '**Add anything new in that same DM**, not in a new report.' },
      { icon: 'clock', text: '**There’s no set reply time**, and a report doesn’t guarantee a particular outcome.' }
    ]
  }
};
