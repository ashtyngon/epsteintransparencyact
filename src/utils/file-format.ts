/** Formatting shared by the build and the browser (no data imported here). */
export type FileRole = 'w' | 'r' | 'm' | 'o';

export const FILE_ROLE: Record<FileRole, string> = {
  w: 'Emailed Epstein',
  r: 'Epstein emailed them',
  m: 'Mentioned in emails',
  o: 'In other files',
};

// Last document number in each Justice Department data set.
const SETS = [3158, 3857, 5586, 8320, 8528, 8998, 9664, 39024, 1262781, 2212882, 2730264, Infinity];

export function documentUrl(id: string): string {
  const n = Number(id.slice(4));
  return `https://www.justice.gov/epstein/files/DataSet%20${SETS.findIndex((last) => n <= last) + 1}/${id}.pdf`;
}

export function fileDate(iso: string): string {
  if (!iso) return '';
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}
