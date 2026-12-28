/**
 * Released Justice Department documents per person (src/data/files.json).
 * w = emails they sent to Jeffrey Epstein, r = emails he sent to them,
 * m = other emails Epstein sent or received that contain their name,
 * o = all other files with their name, including emails between other people.
 * Copies of the same email count once.
 * docs = files listed on the site: [date, document id, role].
 */
import data from '../data/files.json';
import documents from '../data/documents.json';
import summaries from '../data/summaries.json';
import { documentUrl, type FileRole } from './file-format';

export * from './file-format';

export type FileRow = [string, string, FileRole];
export interface PersonFiles {
  w: number;
  r: number;
  m: number;
  o: number;
  docs: FileRow[];
}

const FILES = data as unknown as Record<string, PersonFiles>;

export function getFiles(slug: string): PersonFiles {
  return FILES[slug] || { w: 0, r: 0, m: 0, o: 0, docs: [] };
}

/**
 * Text copies shown on this site (src/data/documents.json): document id -> text.
 * Private people's names and contact details are replaced with "[removed]".
 * Documents about victims, minors, sex, health or family matters have no copy.
 */
const COPIES = documents as unknown as Record<string, string>;
export const copyIds = Object.keys(COPIES);
export const getCopy = (id: string): string | undefined => COPIES[id];

/** One line on what a document says (src/data/summaries.json), written after reading it. */
const SUMMARIES = summaries as Record<string, string>;
export const getSummary = (id: string): string | undefined => SUMMARIES[id];

/** Link to the copy on this site, or to the Justice Department when there is none. */
export function documentLink(id: string): { href: string; label: string } {
  return id in COPIES
    ? { href: `/files/${id}/`, label: id }
    : { href: documentUrl(id), label: `${id} (justice.gov)` };
}

/** Everyone with a profile who is listed for a document. */
export function peopleIn(): Map<string, { slug: string; role: FileRole; date: string }[]> {
  const out = new Map<string, { slug: string; role: FileRole; date: string }[]>();
  for (const [slug, f] of Object.entries(FILES)) {
    for (const [date, id, role] of f.docs) {
      out.set(id, [...(out.get(id) || []), { slug, role, date }]);
    }
  }
  return out;
}
