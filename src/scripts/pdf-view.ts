/** Shows a PDF inside the page. Loaded only when a reader comes near one. */
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import cssUrl from 'pdfjs-dist/legacy/web/pdf_viewer.css?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ready = (async () => {
  // The viewer reads the library from this global
  (globalThis as any).pdfjsLib = pdfjs;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = cssUrl;
  const styled = new Promise((done) => (css.onload = css.onerror = done));
  document.head.prepend(css);
  const [viewer] = await Promise.all([import('pdfjs-dist/legacy/web/pdf_viewer.mjs'), styled]);
  return viewer;
})();

export async function open(root: HTMLElement) {
  const { EventBus, PDFFindController, PDFLinkService, PDFViewer } = await ready;
  const container = root.querySelector<HTMLDivElement>('.pdf-box')!;
  const bar = root.querySelector<HTMLFormElement>('.pdf-bar')!;
  const field = (name: string) => bar.elements.namedItem(name) as HTMLInputElement;
  const hits = root.querySelector('.pdf-hits')!;

  const eventBus = new EventBus();
  const linkService = new PDFLinkService({ eventBus, externalLinkTarget: 2 });
  const findController = new PDFFindController({ eventBus, linkService });
  const viewer = new PDFViewer({ container, eventBus, linkService, findController, annotationMode: 1, annotationEditorMode: -1, removePageBorders: true });
  linkService.setViewer(viewer);

  const doc = await pdfjs.getDocument({
    url: root.dataset.src,
    standardFontDataUrl: '/pdfjs/standard_fonts/',
    wasmUrl: '/pdfjs/wasm/',
    isEvalSupported: false,
  }).promise;

  const started = new Promise<void>((done) => eventBus.on('pagesinit', () => done()));
  viewer.setDocument(doc);
  linkService.setDocument(doc, null);
  await started;
  viewer.currentScaleValue = 'page-width';
  bar.hidden = false;

  const go = (n: number) => {
    if (n >= 1 && n <= doc.numPages) viewer.currentPageNumber = n;
    field('page').value = String(viewer.currentPageNumber);
  };
  const find = (again: boolean) => {
    const query = field('find').value.trim();
    if (!query) hits.textContent = '';
    eventBus.dispatch('find', { source: bar, type: again ? 'again' : '', query, caseSensitive: false, entireWord: false, highlightAll: true, findPrevious: false, matchDiacritics: false });
  };
  const count = ({ matchesCount: c }: { matchesCount?: { current: number; total: number } }) => {
    if (field('find').value.trim() && c) hits.textContent = c.total ? `${c.current} of ${c.total}` : 'No match';
  };
  eventBus.on('updatefindmatchescount', count);
  eventBus.on('updatefindcontrolstate', count);
  eventBus.on('pagechanging', (e: { pageNumber: number }) => {
    if (document.activeElement !== field('page')) field('page').value = String(e.pageNumber);
  });

  let typing = 0;
  field('find').addEventListener('input', () => {
    clearTimeout(typing);
    typing = window.setTimeout(() => find(false), 250);
  });
  bar.addEventListener('submit', (e) => e.preventDefault());
  bar.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
    e.preventDefault();
    if (e.target.name === 'page') go(Number(e.target.value));
    else find(true);
  });
  field('page').addEventListener('change', () => go(Number(field('page').value)));
  field('next').addEventListener('click', () => find(true));
  field('larger').addEventListener('click', () => viewer.increaseScale());
  field('smaller').addEventListener('click', () => viewer.decreaseScale());
  root.querySelectorAll<HTMLButtonElement>('.lines [data-page]').forEach((b) =>
    b.addEventListener('click', () => {
      go(Number(b.dataset.page));
      container.scrollIntoView({ block: 'center' });
      container.focus({ preventScroll: true });
    }),
  );

  let width = container.clientWidth;
  new ResizeObserver(() => {
    if (!container.clientWidth || container.clientWidth === width) return;
    width = container.clientWidth;
    viewer.currentScaleValue = 'page-width';
  }).observe(container);
}
