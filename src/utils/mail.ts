/**
 * Splits the text of a released email into its messages, so that sender,
 * recipient, date, subject and words can be shown apart.
 * Every line of the text ends up in exactly one field. Nothing is rewritten.
 */
export interface Message {
  from: string;
  to: string;
  cc: string;
  date: string;
  subject: string;
  /** Other header lines and lines such as "Begin forwarded message:" */
  extra: string[];
  /** An earlier email whose sender could not be told apart from its words */
  unnamed: boolean;
  body: string[];
}

type Key = 'from' | 'to' | 'cc' | 'date' | 'subject';
const HEADER = /^(from|to|cc|sent|date|subject)\s*:\s*(.*)$/i;
const OTHER = /^(bcc|importance|priority|attachments?|reply-to|resent-from|resent-to|x-[a-z-]+)\s*:/i;
const DIVIDER = /^[-_\s>]*(begin forwarded message|original message|forwarded message|original appointment)\b.{0,12}$/i;
const DAY = '(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*';
const MONTH = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
const DATE = `(?:${DAY}[,.]?\\s+)?(?:${MONTH}\\.?\\s+\\d{1,2},?(?:\\s+\\d{4})?|\\d{1,2}\\.?\\s+${MONTH}\\.?,?(?:\\s+\\d{4})?|\\d{1,4}[./-]\\d{1,2}[./-]\\d{1,4})`;
const TIME = '(?:,|\\s)*(?:at\\s+)?\\d{1,2}[:.]\\d{2}(?::\\d{2})?\\s*(?:[ap]\\.?m\\.?)?(?:\\s*(?:GMT|EST|EDT|PST|PDT|UTC|CET)?\\s*[+-]\\d{4}|\\s+(?:GMT|EST|EDT|PST|PDT|UTC|CET))?';
const REPLY = new RegExp(`^On\\s+(${DATE}(?:${TIME})?)\\s*,?\\s*(.*)$`, 'i');
const DATE_LINE = new RegExp(`^${DATE}(?:${TIME})?$`, 'i');

/** Any other line that opens an earlier email, such as a damaged "On ... wrote:" */
const REPLY_LOOSE = /^On\s.{5,40}\d{1,2}[:=][\d=]{2}/;
const clean = (line: string) => line.replace(/^(?:\s*>)+\s?/, '').trimEnd();
const depth = (line: string) => (line.match(/^(?:\s*>)+/)?.[0].match(/>/g) || []).length;
const keyOf = (word: string): Key => (word.toLowerCase() === 'sent' ? 'date' : (word.toLowerCase() as Key));

function blank(): Message & { set: Set<Key>; quoted: Map<number, [number, string]> } {
  return { from: '', to: '', cc: '', date: '', subject: '', extra: [], unnamed: false, body: [], set: new Set(), quoted: new Map() };
}

/** "Name <address> wrote:" after the date. Undefined when the line is ordinary writing. */
function replyName(rest: string): { from: string; after: string } | undefined {
  const wrote = rest.match(/^(.{0,140}?)\s*<?\s*\bwrote\s*:?\s*(.*)$/i);
  if (wrote) return { from: wrote[1], after: wrote[2] };
  const name = rest.replace(/[<[].*$/, '').trim();
  if (rest.length > 140 || name.split(/\s+/).length > 5 || /[.?!]$/.test(name.replace(/\b[A-Z]\.$/, ''))) return undefined;
  if (name && !/^["'“]?(?:\[removed\]|[A-Z]|jeffrey|jeff)/.test(name) && name !== '>') return undefined;
  return { from: rest, after: '' };
}

export function parseMail(text: string): Message[] {
  const raw = text.split(/\r?\n/);
  const lines = raw.map(clean);
  const next = (from: number, count: number) => {
    const out: string[] = [];
    for (let i = from; i < lines.length && out.length < count; i++) if (lines[i].trim()) out.push(lines[i].trim());
    return out;
  };
  const out = [blank()];
  let now = out[0];
  let last: Key | undefined;
  const start = () => {
    now = blank();
    out.push(now);
    last = undefined;
  };
  const keep = (i: number) => {
    now.body.push(lines[i]);
    if (lines[i].trim()) now.quoted.set(now.body.length - 1, [depth(raw[i]), raw[i].trimEnd()]);
  };
  const written = () => now.body.filter((l) => l.trim()).length;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const header = line.match(HEADER);
    if (header) {
      const key = keyOf(header[1]);
      const ahead = new Set(next(i, 6).flatMap((l) => (l.match(HEADER) ? [keyOf(l.match(HEADER)![1])] : [])));
      const opens = ahead.size >= 2 && (ahead.has('from') || ahead.has('date'));
      if (opens && (now.set.has(key) || (now.set.size > 0 && written() > 3) || (now.set.size === 0 && written() > 0) || (key === 'from' && written() > 0 && now.set.has('from')))) start();
      const stray = !opens && (now.set.has(key) || written() > 3 || now.set.size === 0);
      if (!stray) {
        now[key] = header[2].trim();
        now.set.add(key);
        last = key;
        continue;
      }
    }
    if (OTHER.test(line) && now.set.size > 0 && written() === 0) {
      now.extra.push(line);
      continue;
    }
    // A "--words" line between the headers: the files do not show who wrote it
    if (/^--\S/.test(line) && written() === 0 && now.set.size > 0 && next(i + 1, 3).some((l) => l.match(HEADER) && !now.set.has(keyOf(l.match(HEADER)![1])))) {
      now.extra.push(line);
      continue;
    }
    if (DIVIDER.test(line)) {
      if (now.set.size || written()) start();
      now.extra.push(line);
      continue;
    }
    const reply = line.match(REPLY);
    if (reply && (now.set.size > 0 || written() > 0)) {
      let rest = reply[2];
      let used = 0;
      if (!/\bwrote\b/i.test(rest)) {
        for (let j = i + 1, seen = 0; j < lines.length && seen < 2; j++) {
          if (!lines[j].trim()) continue;
          seen++;
          if (/^.{0,80}\bwrote\s*:?$/i.test(lines[j].trim())) {
            rest = [rest, ...lines.slice(i + 1, j + 1).map((l) => l.trim()).filter(Boolean)].join(' ');
            used = j - i;
            break;
          }
        }
      }
      const who = replyName(rest);
      if (who) {
        start();
        now.date = reply[1].trim();
        now.from = who.from.trim();
        now.set.add('date').add('from');
        if (who.after) now.body.push(who.after);
        i += used;
        continue;
      }
    }
    if (written() + now.set.size > 0 && (REPLY_LOOSE.test(line) || (reply && /\d[:.]\d{2}/.test(reply[1])))) {
      start();
      now.unnamed = true;
      keep(i);
      continue;
    }
    // Headers printed as one column and their values as another
    if (line && written() === 0 && now.set.has('date') && !now.date && DATE_LINE.test(line)) {
      now.date = line;
      continue;
    }
    if (line && written() === 0 && now.set.has('subject') && !now.subject && /^(re|fw|fwd)\s*:/i.test(line)) {
      now.subject = line;
      continue;
    }
    if (line && last && written() === 0 && (last === 'to' || last === 'cc') && /^(?:[<[]?\[email removed\]|<|;)/.test(line)) {
      now[last] += ` ${line}`;
      continue;
    }
    keep(i);
  }
  // Replies typed between quoted lines keep their ">" marks, so it stays clear who wrote what
  for (const m of out) {
    if (new Set([...m.quoted.values()].map((q) => q[0])).size > 1) for (const [i, q] of m.quoted) m.body[i] = q[1];
  }
  // The sender and the words are on one line and cannot be told apart: show the text as it is
  if (out.some((m) => mailName(m.from).length > 60 || (!/[;(]/.test(mailName(m.from)) && mailName(m.from).split(' ').length > 4) || /\bOn\s.*\d{1,2}:\d{2}|\d{1,2}:\d{2}|[.?!]\s+\S/.test(mailName(m.from).replace(/\b(?:[A-Z]|Dr|Mr|Mrs|Ms|Jr|Sr|Prof)\.\s/g, '')))) {
    return [{ from: '', to: '', cc: '', date: '', subject: '', extra: [], unnamed: true, body: trim(raw) }];
  }
  return out
    .map(({ set: _, quoted: __, ...m }) => ({ ...m, body: trim(m.body) }))
    .filter((m) => m.body.length || m.from || m.to || m.cc || m.date || m.subject || m.extra.length);
}

function trim(lines: string[]): string[] {
  let a = 0;
  let b = lines.length;
  while (a < b && !lines[a].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  return lines.slice(a, b);
}

/** The name in a From or To line, without address marks. */
export function mailName(raw: string): string {
  return raw
    .replace(/\\?[<[(]*(?:mailto:)?=?\[(?:email|link) removed\][>\])]*/gi, ' ')
    .replace(/<\s*mailto:[^>]*>?/gi, ' ')
    .replace(/[↵"“”]/g, '')
    .replace(/<[^>]*>?/g, ' ')
    .replace(/[>\]](?=\s|;|,|$)/g, (c, at, all) => (c === ']' && /\[removed$/.test(all.slice(0, at)) ? c : ' '))
    .replace(/^\s*at \d+:\[address removed\]?/i, '')
    .replace(/\[?\S*@\S*|=lt;|\s(?:w|=)?(?:r|=)?=?ote$/gi, ' ')
    .replace(/^\s*on behalf of\s+/i, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([;,])/g, '$1')
    .replace(/^[\s;,:'=]+|[\s;,:'=_]+$/g, '');
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One style for the two machine formats in the files. Any other date stays as printed. */
export function mailDate(raw: string): string {
  const show = (day: string, y: number, m: number, d: number, h: number, min: string, half: string, zone: string) => {
    if (m < 0 || m > 11 || WEEKDAYS[new Date(Date.UTC(y, m, d)).getUTCDay()] !== day.slice(0, 3).toLowerCase()) return raw;
    return `${day.slice(0, 3)}, ${MONTHS[m]} ${d}, ${y}, ${h}:${min} ${half}${zone}`;
  };
  let m = raw.match(/^([A-Z][a-z]{2}), (\d{1,2}) ([A-Z][a-z]{2}) (\d{4}) (\d{2}):(\d{2})(?::\d{2})? \+0000$/);
  if (m) {
    const h = +m[5];
    return show(m[1], +m[4], MONTHS.indexOf(m[3]), +m[2], h % 12 || 12, m[6], h < 12 ? 'AM' : 'PM', ' UTC');
  }
  m = raw.match(/^([A-Z][a-z]{2}) (\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}):\d{2} ([AP]M)$/);
  if (m) return show(m[1], +m[4], +m[2] - 1, +m[3], +m[5], m[6], m[7], '');
  return raw;
}

/** Subject without "Re:", to see whether two messages share it. */
export const bareSubject = (s: string) => s.replace(/^(?:\s*(?:re|fw|fwd|aw|sv)\s*:\s*)+/i, '').trim();

const SMALL = /^(?:sent (?:from|via) |sorry for (?:all )?the typos|get outlook|please note\b|the information contained in this|this (?:e-?mail|message|communication) (?:and|is|may|contains)|confidential|important notice|unauthorized use|if you (?:have received|are not the intended)|copyright -?all rights)/i;
const CLOCK = /^(\d{1,2}(?::\d{2}\s?(?:[ap]\.?m\.?)?|\s?[ap]\.?m\.?)(?:\s?(?:-|–|to)\s?\d{1,2}(?::\d{2})?\s?(?:[ap]\.?m\.?)?)?)[:\s]\s*(.*)$/i;
const DAY_HEAD = new RegExp(`^${DAY}[.,]?\\s+${MONTH}\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?\\b.{0,24}$`, 'i');

export type Part = { kind: 'p' | 'small' | 'day'; text: string } | { kind: 'time'; time: string; text: string };

/** Paragraphs of a message. Schedules become times and entries. */
export function mailParts(body: string[]): Part[] {
  const paras: string[] = [];
  let open: string[] = [];
  const close = () => {
    if (open.length) paras.push(open.join('\n'));
    open = [];
  };
  const schedule = body.filter((l) => CLOCK.test(l.trim())).length >= 3;
  for (const line of body) {
    const t = line.trim();
    if (!t) close();
    else if (SMALL.test(t) || (schedule && (CLOCK.test(t) || DAY_HEAD.test(t)))) {
      close();
      paras.push(t);
    } else open.push(line);
  }
  close();
  return paras.map((text) => {
    const clock = schedule && text.match(CLOCK);
    if (clock) return { kind: 'time', time: clock[1].trim(), text: clock[2] };
    if (schedule && DAY_HEAD.test(text)) return { kind: 'day', text };
    return { kind: SMALL.test(text) ? 'small' : 'p', text };
  });
}

/**
 * The first words someone wrote in the email, with their name: the person asked for if they
 * wrote any, else the first sender. Undefined when the sender or the words are unclear.
 */
export function mailExcerpt(text: string, by?: RegExp): { from: string; text: string } | undefined {
  const all = parseMail(text);
  const theirs = by ? all.filter((m) => !m.unnamed && by.test(mailName(m.from))) : [];
  for (const m of [...theirs, ...all]) {
    const from = mailName(m.from);
    if (m.unnamed || !from || from.includes('[removed]')) return undefined;
    const words = mailParts(m.body)
      .filter((p) => p.kind === 'p')
      .map((p) => p.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (words.length < 3) continue;
    if (/=|\uFFFD|^(?:\[removed\]\W*)+$/.test(words.slice(0, 180))) return undefined;
    // Another person's words may be pasted in: leave the excerpt out rather than credit the wrong one
    if (/^--|^["“'][^"”]+,|show details|\bwrote\b|\d:\d{2} ?[ap]m \(|\b(?:from|sent|to|subject):|^on .{5,30}\d/i.test(words)) return undefined;
    return { from, text: words.length > 170 ? `${words.slice(0, 160).replace(/\s+\S*$/, '')} …` : words };
  }
  return undefined;
}
