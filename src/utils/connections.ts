/**
 * Connection graph built from the released emails. An edge means that one of the
 * two people sent an email on which the other was a recipient (to, cc or bcc).
 * Data: src/data/email-links.json, rows of [slugA, slugB, emails, exampleDocumentIds].
 * Jeffrey Epstein is left out because nearly everyone here wrote to him.
 */
import type { CollectionEntry } from 'astro:content';
import emailLinks from '../data/email-links.json';

type EmailLink = [string, string, number, string[]];
const LINKS = emailLinks as unknown as EmailLink[];

export interface PersonRef {
  slug: string;
  name: string;
  category: string;
  image?: string;
}

export interface ConnectionEdge {
  slug: string;
  name: string;
  category: string;
  emails: number;
  docs: string[];
}

export interface GraphNode {
  id: string;
  name: string;
  category: string;
  degree: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  weight: number;
}

/** Map slug -> {name, category, image}; the single resolver for all edges. */
export function getPeopleIndex(people: CollectionEntry<'people'>[]): Map<string, PersonRef> {
  const idx = new Map<string, PersonRef>();
  for (const p of people) {
    idx.set(p.id, {
      slug: p.id,
      name: p.data.name,
      category: p.data.category,
      image: p.data.image || undefined,
    });
  }
  return idx;
}

/** Everyone who shared an email with one person, most emails first. */
export function getConnectionsFor(
  slug: string,
  peopleIndex: Map<string, PersonRef>,
): ConnectionEdge[] {
  const out: ConnectionEdge[] = [];
  for (const [a, b, emails, docs] of LINKS) {
    if (a !== slug && b !== slug) continue;
    const ref = peopleIndex.get(a === slug ? b : a);
    if (ref) out.push({ slug: ref.slug, name: ref.name, category: ref.category, emails, docs });
  }
  return out.sort((x, y) => y.emails - x.emails || x.name.localeCompare(y.name));
}

/** Nodes and undirected edges for the network page. People with no edge are left out. */
export function buildGlobalGraph(people: CollectionEntry<'people'>[]): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  const idx = getPeopleIndex(people);
  const edges = LINKS.filter(([a, b]) => idx.has(a) && idx.has(b)).map(([source, target, weight]) => ({
    source,
    target,
    weight,
  }));
  const degree: Record<string, number> = {};
  for (const e of edges) {
    degree[e.source] = (degree[e.source] || 0) + 1;
    degree[e.target] = (degree[e.target] || 0) + 1;
  }
  const nodes = people
    .filter((p) => degree[p.id])
    .map((p) => ({ id: p.id, name: p.data.name, category: p.data.category, degree: degree[p.id] }));
  return { nodes, edges };
}
