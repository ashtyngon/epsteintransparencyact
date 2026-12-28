import type { FileRole } from './file-format';

export const ROLE_ICON = { w: 'sent', r: 'received', m: 'mention', o: 'other' } as const satisfies Record<FileRole, string>;

export const CATEGORY_ICON = {
  biography: 'biography',
  legal: 'legal',
  'document-release': 'documents',
  legislation: 'legislation',
  investigation: 'investigation',
  media: 'news',
  'civil-litigation': 'civil',
  network: 'connections',
  other: 'political',
} as const;
