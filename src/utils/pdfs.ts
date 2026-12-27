import data from '../data/pdfs.json';

/** Public PDFs kept on this site (public/pdf). lines = exact words from the page given. */
export interface Pdf {
  id: string;
  title: string;
  by: string;
  pages: number;
  urls: string[];
  lines: { who: string; page: number; text: string }[];
}

export const PDFS = data as Pdf[];

/** PDFs that a page links to in its text or sources. */
export const pdfsIn = (...texts: (string | undefined)[]): Pdf[] => {
  const all = texts.join('\n');
  return PDFS.filter((p) => p.urls.some((u) => all.includes(u)));
};
