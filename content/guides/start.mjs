// "Start now": the newcomer journey, from zero to the first task. Facts from the guidelines,
// section 1 (accounts and subscriptions) and the onboarding page.
export default {
  id: 'start',
  title: 'Start now',
  summary: 'New to Beekeeper? Six steps from zero to your first task.',
  journey: [
    {
      id: 'webinar',
      icon: 'play',
      title: 'Watch the onboarding webinar',
      text: 'Account setup, the three models and what to submit, in one session.',
      video: 'webinar'
    },
    {
      id: 'tools',
      icon: 'users',
      title: 'Find your way around Outlier',
      text: 'Three places: the Outlier dashboard (your earnings, missions and quality), the Outlier Community (the project channel, the QMs and the War Room) and this hub.',
      visual: { kind: 'image', src: 'media/platform/community.webp', alt: 'The Beekeeper-channel on the Outlier Community: the channel, its links, the QM team’s working hours, and chats and DMs' },
      links: [{ label: 'The Outlier platform, with screenshots', route: 'platform', icon: 'users' }]
    },
    {
      id: 'models',
      icon: 'users',
      title: 'Set up the models',
      text: 'Use one new email address for the accounts you set up for this project. UK tasks use Agent Gemini and Muse only.',
      visual: { kind: 'models' },
      warn: 'These accounts are for project tasks only: personal use gets you removed. Prices are US list prices; you may be charged in CAD or AUD.'
    },
    {
      id: 'phone',
      icon: 'phone',
      title: 'Get your phone ready',
      text: 'Turn on Do Not Disturb, then make a test screen recording. It must show the model being selected and the whole session.',
      visual: { kind: 'phone', variant: 'record' }
    },
    {
      id: 'watch',
      icon: 'play',
      title: 'Watch a whole task on your phone',
      text: 'One clip per model, carried all the way to the user’s goal. Pick your phone.',
      visual: { kind: 'perModel' }
    },
    {
      id: 'first',
      icon: 'rocket',
      title: 'Do your first task',
      text: 'When you open a task, check that it is yours before anything else. Then follow it screen by screen, play the user, record each model, and check everything in Hive Tool before you submit.',
      visualTitle: 'First, check the task is yours',
      visual: { kind: 'eligible' },
      warn: 'Only take tasks for your own market, on the phone you actually use, in its native apps. A task in another locale or on another operating system gets you removed from the project.',
      linksTitle: 'Then, step by step',
      links: [
        { label: 'The task, step by step', route: 'task', icon: 'task' },
        { label: 'Play the user', route: 'role', icon: 'chat' },
        { label: 'Record the conversation', route: 'record', icon: 'record' },
        { label: 'Hive Tool, step by step', route: 'hive-tool', icon: 'hive' },
        { label: 'Before you submit', route: 'checklist', icon: 'check' }
      ]
    }
  ],
  models: [
    { name: 'Agent Gemini', letter: 'A', tone: 'blue', app: 'Gemini app', need: 'The demo account in your task', facts: ['Log in with the main account; the backup only if the main won’t work', 'Open the sidebar and tap Gemini (New): there is no model picker', 'Nothing to claim and nothing to buy'] },
    { name: 'Muse', letter: 'B', tone: 'gold', app: 'Muse app', need: 'Your own Meta account', facts: ['Start on the free plan', 'Buy Power ($20/month) only if you reach the free weekly limit', 'Keep every receipt'] },
    { name: 'Dots', letter: 'C', tone: 'green', app: 'ChatGPT app, Dot tab', need: 'ChatGPT Plus ($20/month)', facts: ['Your first Dot is included', 'No Dot yet? Ask your QM before buying a higher plan', 'Keep the receipt'] }
  ],
  ready: [
    'I read the guidelines.',
    'I opened the launch thread.',
    'I created one new email address for this project’s accounts.',
    'I can sign in to Agent Gemini with the main demo account, and open it from the sidebar’s Gemini (New) entry.',
    'Muse is installed, signed in with a Meta account, on the free plan.',
    'I have ChatGPT Plus for Dots, the receipt is saved, and my Dot shows in the app (or I asked my QM).',
    'My screen recording works on my phone and shows the model being selected.',
    'I know where to ask: my QM, the War Room and the community.'
  ]
};
