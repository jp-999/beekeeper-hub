import { buildSearchIndex } from '@/lib/content/search';

// Written once at build time to out/search.json; the search box loads it on first use.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(buildSearchIndex());
}
