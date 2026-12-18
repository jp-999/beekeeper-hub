// "Onboarding": the team's "Outlier Platform Quick Guideline - Beekeeper Project" doc (its "Updated Guideline":
// Getting Started with Beekeeper), one page per section, in the doc's own order and with its own names.
// The doc's section 4, "Beekeeper Hub", is the overview page's map of the hub (the reader is already in it), so the
// six pages are the doc's other six sections. The screenshots come from the team's earlier quick guide
// (media/platform/: personal details blurred, numbers matching the legends).
// Text rules: plain English, short, no em dashes. **bold** and `code` work in any text.

export default {
  id: 'onboarding',
  title: 'Onboarding',
  heading: 'Getting started with Beekeeper',
  tagline: 'A quick guide for new Outlier contributors',
  summary: 'New to Outlier? Six short steps: the platform, where to get help, your accounts, and what to do before your first task.',
  welcome: 'Welcome to Beekeeper! If you’re new to Outlier, this guide helps you find your way around the platform, find the project’s resources, get support, and know what to do before your first task.',
  calm: 'You don’t need to learn everything at once. Start with step 1.',

  /* The doc's section 4, "Beekeeper Hub": what the hub includes, each item opening its place in the hub. */
  hub: {
    title: 'This hub is your main reference',
    text: 'The Beekeeper Hub has the project’s instructions and training resources. Keep it open while you work on your tasks.',
    items: [
      { icon: 'flag', label: 'Project onboarding', route: 'onboarding', where: 'You are here' },
      { icon: 'play', label: 'Agent setup and video walkthroughs', route: 'videos', where: 'Start · Videos' },
      { icon: 'book', label: 'Examples of completed tasks', route: 'examples', where: 'Quality · Rated examples' },
      { icon: 'alert', label: 'Common errors and how to avoid them', route: 'common-errors', where: 'Quality · Common errors' },
      { icon: 'star', label: 'Task evaluation requirements', route: 'satisfaction', where: 'Rate' },
      { icon: 'tool', label: 'Technical troubleshooting', route: 'troubleshooting', where: 'Troubleshooting' },
      { icon: 'check', label: 'Submission requirements', route: 'checklist', where: 'Quality · Checklist' }
    ],
    tip: 'Bookmark this hub so it’s always one tap away.'
  },

  pages: [
    {
      id: 'dashboard',
      title: 'Outlier Dashboard',
      icon: 'home',
      short: 'Your projects, tasks, earnings and feedback',
      summary: 'Where you manage your projects, open your tasks, and check your earnings, missions and feedback.',
      access: { label: 'app.outlier.ai/dashboard', url: 'https://app.outlier.ai/dashboard' },
      blocks: [
        {
          kind: 'tiles', title: 'The main menu',
          items: [
            { icon: 'home', name: 'Home', text: 'Your current project, whether tasks are available, and where you continue onboarding or tasking.' },
            { icon: 'store', name: 'Marketplace', text: 'Other projects to explore, if your account has this feature.' },
            { icon: 'coin', name: 'Earnings', text: 'What you earned for the work you completed, across Outlier projects.', mark: 1 },
            { icon: 'target', name: 'Missions', text: 'Extra rewards, for example for a number of tasks in a set time, or for attending a webinar. Each mission has its own requirements, deadline and eligibility: read them before you start.', mark: 2 },
            { icon: 'ok', name: 'Quality', text: 'Feedback and quality scores for the tasks you submitted. Use it to see what went well and what to improve.', mark: 3 },
            { icon: 'users', name: 'Community', text: 'The Outlier Community: project announcements, resources and support. Open your profile menu, top right, and choose **Community**.', mark: 4 }
          ]
        },
        {
          kind: 'shots',
          items: [
            { src: 'media/platform/dashboard-home.webp', alt: 'The Outlier dashboard home page, with the main menu along the top (Home, Marketplace, Earnings, Missions, Quality) and the profile menu open at the top right, showing Community. Personal details are blurred.', caption: 'The dashboard home, with the profile menu open: Community (4) is in it' },
            { src: 'media/platform/dashboard-bar.webp', alt: 'The top bar of the Outlier dashboard, with Earnings (1), Missions (2) and Quality (3) marked', caption: 'The top bar: Earnings (1), Missions (2), Quality (3)' }
          ]
        },
        {
          kind: 'steps', title: 'How to get to Beekeeper',
          items: [
            'Log in to your Outlier account.',
            'Find **Beekeeper** in your projects.',
            'Complete the required onboarding courses and screening, if you haven’t yet.',
            'Once you’re eligible and tasks are available, choose to start or continue tasking.'
          ]
        }
      ]
    },
    {
      id: 'community',
      title: 'Outlier Community (OC)',
      nav: 'Outlier Community',
      icon: 'chat',
      short: 'The project channel, news and the QMs',
      summary: 'Where you stay connected with the Beekeeper project team and other contributors.',
      access: { label: 'community.outlier.ai', url: 'https://community.outlier.ai/' },
      blocks: [
        {
          kind: 'list', title: 'In the Beekeeper project channel',
          items: ['Project announcements and updates', 'Guidelines and training resources', 'Webinar schedules', 'War Room access', 'Answers to common questions', 'Support from the project team'],
          link: { label: 'Open the Beekeeper channel', config: 'community' }
        },
        {
          kind: 'shots',
          items: [
            { src: 'media/platform/community.webp', alt: 'The Beekeeper-channel on the Outlier Community, with the channel (1), its links (2), the QM team’s working hours (3) and chats and DMs (4) marked', caption: 'The Beekeeper channel on the OC', legend: ['The Beekeeper channel', 'Links to the guidelines, this hub and the War Room', 'The QM team’s working hours, in Pacific time', 'Chats and DMs with any QM or project member'] }
          ]
        },
        {
          kind: 'where', title: 'Where should I ask?',
          items: [
            { icon: 'news', name: 'Project Announcements', text: 'Check important updates and changes to the project.' },
            { icon: 'help', name: 'Project Help', text: 'Ask about task instructions, technical issues or project requirements.' },
            { icon: 'users', name: 'Project Lounge', text: 'Connect with other contributors and join project discussions.' },
            { icon: 'chat', name: 'Direct Messages', text: 'Contact a Quality Manager (QM) when you need help one to one.' }
          ]
        },
        {
          kind: 'shots',
          items: [
            { src: 'media/platform/community-channel.webp', alt: 'The Beekeeper channel on the Outlier Community: the welcome post with links to the guidelines, the hub and the War Room, the QM team’s working hours, and the Project Announcements, Project Help and Project Lounge cards.', caption: 'The Beekeeper channel: its links, the QM team’s hours, then Project Announcements, Project Help and Project Lounge' }
          ]
        },
        { kind: 'callout', tone: 'tip', title: 'QM hours on your own clock', text: 'The OC posts the QM team’s hours in Pacific time. Get help shows the same hours on your clock, and who’s online now.', link: { label: 'QMs and their hours', route: 'help', anchor: 'qms' } }
      ]
    },
    {
      id: 'war-room',
      title: 'War Room (WR)',
      nav: 'War Room',
      icon: 'meet',
      short: 'Live help from the project team',
      summary: 'A live support space: ask your question and get guidance from the project team.',
      blocks: [
        {
          kind: 'list', title: 'Use it when',
          items: ['You need help getting started', 'You’re unsure about a task requirement', 'You have trouble setting up an account or an app', 'You hit a technical issue', 'You need feedback or the guidelines explained']
        },
        { kind: 'live', text: 'Check the Beekeeper channel on the OC for the current schedule and the access link.' },
        { kind: 'callout', tone: 'tip', title: 'No need to wait', text: 'You don’t have to finish your first task before you ask for help.' }
      ]
    },
    {
      id: 'accounts',
      title: 'Account setup and subscriptions',
      nav: 'Account setup',
      icon: 'phone',
      short: 'Three agents, your project accounts, receipts',
      summary: 'Beekeeper tests three AI agents in their native phone apps. Here is what each one needs.',
      blocks: [
        { kind: 'lead', text: 'You test **Agent Gemini**, **Muse** and **Dots**, each in its own phone app. Follow the official setup instructions for each agent, and use the project accounts, never your personal ones. UK tasks use Agent Gemini and Muse only.' },
        { kind: 'models' },
        {
          kind: 'rules', title: 'Your accounts',
          items: [
            { icon: 'mail', text: 'Use **one new email address** for all the accounts you set up for this project.' },
            { icon: 'lock', text: '**Project tasks only.** Account use is tracked: personal use gets you removed from the project.' },
            { icon: 'no', text: 'Don’t use the demo account for any new subscription.' },
            { icon: 'help', text: 'Think you need a higher plan? **Ask your QM first.** Buy only the plans on this page.' }
          ]
        },
        {
          kind: 'money', title: 'Paying, and getting paid back',
          items: [
            { icon: 'coin', name: 'You pay first', text: 'With your own payment method. Prices are US list prices (2 Dec 2026): you may be charged in CAD or AUD, and the amount can differ.' },
            { icon: 'receipt', name: 'Keep every receipt', text: 'Save the receipt or invoice for every charge, and follow the official reimbursement instructions.' },
            { icon: 'clock', name: 'Paid back in two weeks', text: 'The reimbursement for the plans you bought is paid two weeks after you start your first task.' },
            { icon: 'users', name: 'Costs holding you back?', text: 'Contact the project team. Upfront subscription help may be available if you plan to task actively on Beekeeper.' }
          ]
        },
        { kind: 'callout', tone: 'note', title: 'Need more?', text: 'The full rule is in the guidelines, section 1. Or ask a QM live in the War Room.', link: { label: 'Guidelines 1: Accounts and subscriptions', route: 'g1', anchor: 'accounts-and-subscriptions' } }
      ]
    },
    {
      id: 'questions',
      title: 'Common issues or questions (Q&A)',
      nav: 'Common questions',
      icon: 'help',
      short: 'Quick answers new contributors need',
      summary: 'Quick answers to what new contributors ask most. Tap a question to open it.',
      blocks: [
        {
          kind: 'qa',
          items: [
            { id: 'no-tasks', q: 'I passed the screening, but there are no tasks available.', a: 'Check your Outlier Dashboard. If it doesn’t change, contact the project team.', links: [{ label: 'Outlier Dashboard', route: 'dashboard' }] },
            { id: 'queue', q: 'Beekeeper is not my first project in the queue.', a: 'Another project may have priority. Contact the project team if this keeps you from Beekeeper.' },
            { id: 'no-oc', q: 'I can’t access the Outlier Community.', a: 'Let the project team know, so they can help you find the right support channel.', links: [{ label: 'War Room', route: 'war-room' }] },
            { id: 'agent-setup', q: 'I’m having trouble setting up one of the agents.', a: 'Watch the agent walkthroughs, or ask for help in the War Room.', links: [{ label: 'Videos', route: 'videos' }, { label: 'War Room', route: 'war-room' }] },
            { id: 'feedback', q: 'I don’t understand my task feedback.', a: 'Read it in the **Quality** section of your dashboard. If you still need it explained, reach out to the project team.', links: [{ label: 'Outlier Dashboard', route: 'dashboard' }, { label: 'How QC reviews', route: 'qc' }] },
            { id: 'reimbursement', q: 'When will I get the reimbursement for the paid subscriptions?', a: 'Two weeks after you start your first task.', links: [{ label: 'Account setup', route: 'accounts' }] },
            { id: 'pausing', q: 'How does pausing a task work?', a: 'The task tracks your time on these clocks:', clocks: [
              { icon: 'clock', name: 'Tasking time', text: 'The time set for the task, shown in the dashboard or in the task.' },
              { icon: 'redo', name: 'Exceeded time', text: 'Extra time the project team allows to keep tasking, at a lower pay rate.' },
              { icon: 'pause', name: 'Pause time', text: 'Time with the task paused. Use up the whole pause limit and the task stays paused, but your tasking time starts running. Once the tasking time cap is reached, you go on in exceeded time.' },
              { icon: 'ok', name: 'Submission time', text: 'The time to submit the task once the tasking, exceeded and pause time have run out.' }
            ] },
            { id: 'blocker', q: 'A warning or an unknown blocker shows up during the task. What do I do?', a: 'Go through these in order:', steps: [
              '**An AI linter warning?** Check whether what it says really applies to your submission. If you’re sure your answer is right, click **Invalid** beside it and explain why you disagree in the box that opens.',
              '**Still there, or another unknown error?** Reach out to a QM for help right away. There is almost always a QM in the War Room: check the schedule.',
              '**Nobody can help?** You may skip the task and submit a support ticket asking to be paid for the time you worked. Send everything with it: the task ID (top left corner), your Outlier ID, your Outlier email, screenshots and a short description of what happened.'
            ], links: [{ label: 'War Room', route: 'war-room' }] },
            { id: 'report', q: 'How do I report a technical issue?', a: 'Include a screenshot, your Conversation ID if there is one, and a short description of what happened. Make sure the screenshots show no personal information.', links: [{ label: 'What to put in your message', route: 'help', anchor: 'what-to-put-in-your-message' }] }
          ]
        }
      ]
    },
    {
      id: 'first-task',
      title: 'Before starting your first task',
      nav: 'Before your first task',
      icon: 'rocket',
      short: 'Eight checks, then you’re ready',
      summary: 'Eight checks. Tick each one off, then go to Start now.',
      blocks: [
        {
          kind: 'checklist', key: 'ob',
          items: [
            { text: 'Complete the required onboarding and screening.', link: { label: 'Outlier Dashboard', route: 'dashboard' } },
            { text: 'Find the Beekeeper channel on the Outlier Community.', link: { label: 'Outlier Community', route: 'community' } },
            { text: 'Bookmark the Beekeeper Hub.' },
            { text: 'Review the account setup instructions. One new email address for this project’s accounts.', link: { label: 'Account setup', route: 'accounts' } },
            { text: 'Get the mobile apps ready: Agent Gemini opens from the sidebar’s **Gemini (New)** with the main demo account, Muse is on the free plan with a Meta account, your Dot shows in the ChatGPT app (or you asked your QM), and a test screen recording works.', link: { label: 'Get your phone ready', route: 'start', anchor: 'j-phone' } },
            { text: 'Review the task guidelines.', link: { label: 'Full guidelines', route: 'guidelines' } },
            { text: 'Know where to ask for help: anyone from the project team on the Outlier Community, or the War Room, where QMs give live support. QM hours are posted on the OC.', link: { label: 'QMs and their hours', route: 'help', anchor: 'qms' } },
            { text: 'Working on your phone is already counted in the task time: your hours on the phone are normally paid as expected.' }
          ]
        },
        { kind: 'finish', text: 'If something is unclear, please reach out. The project team is here to help you get started.', title: 'Welcome to Beekeeper!', cta: { label: 'Go to Start now', route: 'start' } }
      ]
    }
  ],

  /* What each agent needs (the guidelines, section 1). Shown on Account setup. */
  models: [
    { name: 'Agent Gemini', letter: 'A', tone: 'blue', app: 'Gemini app', need: 'The demo account in your task', facts: ['Log in with the main account; the backup only if the main won’t work', 'Open the sidebar and tap Gemini (New): there is no model picker', 'Nothing to claim and nothing to buy'] },
    { name: 'Muse', letter: 'B', tone: 'gold', app: 'Muse app', need: 'A Meta account for this project', facts: ['Start on the free plan (it has a weekly limit)', 'Buy Power ($20/month) only if you reach the free limit and can’t finish your tasks', 'Keep every receipt'] },
    { name: 'Dots', letter: 'C', tone: 'green', app: 'ChatGPT app, Dot tab', need: 'ChatGPT Plus ($20/month)', facts: ['Paid only: your first Dot is included', 'Dots is rolling out to Plus accounts from 2 Dec 2026. No Dot yet? Ask your QM before you buy a higher plan', 'Keep the receipt'] }
  ]
};
