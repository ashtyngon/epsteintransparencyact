/**
 * Lays out the "who emailed whom" map at build time. Every name is a readable label
 * and labels never overlap. Lesley Groff wrote to almost everyone here, so the map
 * leaves her out; the page says so and her own view still has everyone.
 */
import Graph from 'graphology';
import forceAtlas2 from 'graphology-layout-forceatlas2';

export type Pair = [string, string, number, string[]];
export const MAP_W = 1240;
export const MAP_H = 800;
const H = 26;
const GAP_X = 14;
const GAP_Y = 16;
const HUB = 'lesley-groff';
export const labelWidth = (name: string) => name.length * 7.7 + 8;

export function layoutMap(pairs: Pair[], names: Map<string, string>, people = 60) {
  const links = pairs.filter(([a, b]) => a !== HUB && b !== HUB);
  const total = new Map<string, number>();
  for (const [a, b, n] of links) for (const p of [a, b]) total.set(p, (total.get(p) ?? 0) + n);
  const top = new Set([...total].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, people).map(([p]) => p));

  // The two strongest links of each person keep the lines readable
  const kept = new Map<string, number>();
  const used = new Map<string, Pair>();
  for (const p of links.filter(([a, b]) => top.has(a) && top.has(b))) {
    const [a, b] = p;
    if ((kept.get(a) ?? 0) < 2 || (kept.get(b) ?? 0) < 2) {
      used.set(`${a}|${b}`, p);
      kept.set(a, (kept.get(a) ?? 0) + 1);
      kept.set(b, (kept.get(b) ?? 0) + 1);
    }
  }

  const ids = [...top].filter((p) => kept.has(p));
  const lines = [...used.values()];

  // Try several starting orders and keep the layout with the fewest tangles
  let best = new Map<string, Spot>();
  let least = Infinity;
  for (let seed = 1; seed <= 60; seed++) {
    const pos = place(ids, lines, names, seed);
    const n = tangles(pos, lines);
    if (n < least) [best, least] = [pos, n];
  }
  return { pos: best, lines, h: H };
}

type Spot = { x: number; y: number; w: number };

function place(ids: string[], lines: Pair[], names: Map<string, string>, seed: number) {
  const g = new Graph({ type: 'undirected' });
  ids.forEach((id, i) => {
    const t = (2 * Math.PI * ((i * (2 * seed + 1) + seed) % ids.length)) / ids.length + i * 0.01;
    g.addNode(id, { x: Math.cos(t) * 100, y: Math.sin(t) * 100 });
  });
  for (const [a, b, n] of lines) g.addEdge(a, b, { weight: Math.log2(n + 1) });
  forceAtlas2.assign(g, { iterations: 500, settings: { linLogMode: false, gravity: 0.9, scalingRatio: 14, edgeWeightInfluence: 0.3, slowDown: 5 } });

  // Spread by rank on each axis, half and half with the real position, to fill the frame
  const pos = new Map<string, Spot>();
  const axis = (k: 'x' | 'y', size: number) => {
    const sorted = [...ids].sort((a, b) => g.getNodeAttribute(a, k) - g.getNodeAttribute(b, k));
    const lo = g.getNodeAttribute(sorted[0], k);
    const hi = g.getNodeAttribute(sorted.at(-1)!, k);
    return new Map(sorted.map((id, i) => [id, size * (0.6 * (i / (sorted.length - 1)) + 0.4 * ((g.getNodeAttribute(id, k) - lo) / (hi - lo)))]));
  };
  const xs = axis('x', MAP_W);
  const ys = axis('y', MAP_H);
  for (const id of ids) pos.set(id, { x: xs.get(id)!, y: ys.get(id)!, w: labelWidth(names.get(id)!) });

  const all = [...pos.values()];
  for (let step = 0; step < 3000; step++) {
    let moved = false;
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i];
        const b = all[j];
        const ox = (a.w + b.w) / 2 + GAP_X - Math.abs(a.x - b.x);
        const oy = H + GAP_Y - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (oy < ox) {
          const s = (a.y <= b.y ? 1 : -1) * (oy / 2 + 0.1);
          a.y -= s;
          b.y += s;
        } else {
          const s = (a.x <= b.x ? 1 : -1) * (ox / 2 + 0.1);
          a.x -= s;
          b.x += s;
        }
      }
    }
    for (const p of all) {
      p.x = Math.min(MAP_W - p.w / 2, Math.max(p.w / 2, p.x));
      p.y = Math.min(MAP_H - H / 2, Math.max(H / 2, p.y));
    }
    if (!moved) break;
  }
  return pos;
}

/** Lines that cross each other, plus lines that pass behind someone else's name (worse). */
function tangles(pos: Map<string, Spot>, lines: Pair[]) {
  const side = (a: Spot, b: Spot, c: { x: number; y: number }) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  let n = 0;
  lines.forEach(([a, b], i) => {
    const [p, q] = [pos.get(a)!, pos.get(b)!];
    for (const [c, d] of lines.slice(i + 1)) {
      if (a === c || a === d || b === c || b === d) continue;
      const [r, s] = [pos.get(c)!, pos.get(d)!];
      if (side(p, q, r) !== side(p, q, s) && side(r, s, p) !== side(r, s, q)) n += 1;
    }
    for (const [id, o] of pos) {
      if (id === a || id === b) continue;
      for (let t = 0.05; t < 1; t += 0.05) {
        if (Math.abs(p.x + (q.x - p.x) * t - o.x) < o.w / 2 && Math.abs(p.y + (q.y - p.y) * t - o.y) < H / 2) { n += 2; break; }
      }
    }
  });
  return n;
}
