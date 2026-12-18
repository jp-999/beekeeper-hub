// "Start now": the newcomer journey, from the webinar to the first task. The platform and the accounts are in
// Onboarding (the team's Platform Quick Guidelines); this journey links there instead of repeating them.
export default {
  id: 'start',
  title: 'Start now',
  summary: 'New to Beekeeper? Four steps from the webinar to your first task. New to Outlier too? Do Onboarding first.',
  journey: [
    {
      id: 'webinar',
      icon: 'play',
      title: 'Watch the onboarding webinar',
      text: 'Account setup, the three models and what to submit, in one session.',
      video: 'webinar'
    },
    {
      id: 'phone',
      icon: 'phone',
      title: 'Get your phone ready',
      text: 'Install the three apps and sign in with your project accounts. Turn on Do Not Disturb, then make a test screen recording: it must show the model being selected and the whole session.',
      visual: [{ kind: 'apps' }, { kind: 'phone', variant: 'record' }],
      links: [
        { label: 'Account setup and subscriptions', route: 'accounts', icon: 'phone' },
        { label: 'Record the conversation', route: 'record', icon: 'record' }
      ]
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
  /* The checks before a first task are Onboarding's last step: Start now links there. */
  ready: { route: 'first-task', title: 'Ready for your first task?', text: 'Run the eight checks in Onboarding: Before starting your first task.' }
};
