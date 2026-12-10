import type { Metadata } from 'next';
import QcGuide, { type QcGuideData } from '@/components/QcGuide';
import { HelpCard, PageHeader } from '@/components/Page';
import data from '@/content/qc-guide/beekeeper-qc-guide.json';
import { m } from '@/lib/messages';

export const metadata: Metadata = { title: m.sections.qcGuide.title };

export default function QcGuidePage() {
  const guide = data as unknown as QcGuideData;
  return (
    <>
      <PageHeader
        crumbs={[{ label: m.nav.home, href: '/' }, { label: m.nav.groups.quality }, { label: m.sections.qcGuide.title }]}
        eyebrow={m.pages.qcGuide.eyebrow}
        title={m.sections.qcGuide.title}
        lead={guide.lead}
      />
      <QcGuide data={guide} strings={m.pages.qcGuide.strings} />
      <HelpCard />
    </>
  );
}
