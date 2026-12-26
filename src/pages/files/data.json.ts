import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getFiles, getCopy, getSummary } from '../../utils/files';

/** Rows for the files page: [date, document id, role, person slug, person name, 1 if readable here, what it says]. */
export const GET: APIRoute = async () => {
  const people = await getCollection('people');
  const rows = people
    .flatMap((p) => getFiles(p.id).docs.map((d) => [...d, p.id, p.data.name, getCopy(d[1]) ? 1 : 0, getSummary(d[1]) || '']))
    .sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0));
  return new Response(JSON.stringify(rows), { headers: { 'Content-Type': 'application/json' } });
};
