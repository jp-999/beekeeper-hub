import type { Metadata } from 'next';
import FeaturedPage from '@/components/FeaturedPage';
import { m } from '@/lib/messages';

export const metadata: Metadata = { title: m.sections.examples.title };

export default function Page() {
  return <FeaturedPage k="examples" />;
}
