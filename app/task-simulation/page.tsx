import type { Metadata } from 'next';
import TaskSimulation, { type TaskSimData } from '@/components/TaskSimulation';
import { HelpCard, PageHeader } from '@/components/Page';
import data from '@/content/task-simulation/beekeeper-task-simulation.json';
import { m } from '@/lib/messages';

export const metadata: Metadata = { title: m.sections.taskSimulation.title };

export default function TaskSimulationPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: m.nav.home, href: '/' }, { label: m.nav.groups.task }, { label: m.sections.taskSimulation.title }]}
        title={m.sections.taskSimulation.title}
        lead={m.pages.taskSimulation.lead}
      />
      <TaskSimulation data={data as unknown as TaskSimData} basePath={process.env.PAGES_BASE_PATH || ''} />
      <HelpCard />
    </>
  );
}
