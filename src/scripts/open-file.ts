import { close as closeIcon, files as fileIcon } from '../data/icons.json';

/** Opens an email from the files under the line that links to it, without leaving the page. */
const mark = (d: string) => `<svg class="icon" viewBox="0 -960 960 960" aria-hidden="true"><path d="${d}"/></svg>`;
const FILE = /^\/files\/EFTA\w+\/$/;
let made = 0;

document.addEventListener('click', async (e) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="/files/EFTA"]');
  if (!link || !FILE.test(link.pathname)) return;
  e.preventDefault();

  const old = link.getAttribute('aria-controls');
  if (old && document.getElementById(old)) return shut(link);

  const box = document.createElement('div');
  box.className = 'opened';
  box.id = `opened-${++made}`;
  link.setAttribute('aria-controls', box.id);
  link.setAttribute('aria-expanded', 'true');
  try {
    const res = await fetch(link.pathname);
    if (!res.ok) throw new Error(String(res.status));
    const mail = new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('.mail');
    if (!mail) throw new Error('empty');
    const bar = document.createElement('p');
    bar.className = 'opened-bar';
    const full = document.createElement('a');
    full.href = link.pathname;
    full.className = 'with-icon';
    full.innerHTML = `${mark(fileIcon)}Open this file`;
    full.addEventListener('click', (ev) => ev.stopPropagation());
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'with-icon';
    close.innerHTML = `${mark(closeIcon)}Close`;
    close.addEventListener('click', () => {
      shut(link);
      link.focus();
    });
    bar.append(full, close);
    box.append(document.importNode(mail, true), bar);
  } catch {
    location.href = link.href;
    return;
  }
  const line = link.closest('li, p, blockquote, td') || link;
  if (line.matches('li, td')) line.append(box);
  else line.after(box);
});

function shut(link: Element) {
  document.getElementById(link.getAttribute('aria-controls') || '')?.remove();
  link.removeAttribute('aria-controls');
  link.setAttribute('aria-expanded', 'false');
}
