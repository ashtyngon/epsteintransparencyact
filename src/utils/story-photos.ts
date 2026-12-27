import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * A photo for each story in a list: someone named in its headline or summary.
 * A photo is not repeated within ten stories. Victims and Epstein are left out.
 */
export async function storyPhotos(list: CollectionEntry<'articles'>[]): Promise<(string | undefined)[]> {
  const people = (await getCollection('people', (p) => !!p.data.image && p.data.category !== 'victim-survivor' && p.id !== 'jeffrey-epstein'))
    .map((p) => ({ image: p.data.image as string, names: [p.data.name, ...p.data.aliases] }));
  const used: (string | undefined)[] = [];
  for (const { data } of list) {
    const text = `${data.title}\n${data.summary}`;
    const at = (names: string[]) => Math.min(...names.map((n) => text.indexOf(n)).filter((i) => i >= 0), Infinity);
    const own = data.image?.startsWith('/images/articles/') || people.some((p) => p.image === data.image) ? [data.image] : [];
    const named = people
      .map((p) => ({ image: p.image, i: at(p.names) }))
      .filter((p) => p.i < Infinity)
      .sort((a, b) => a.i - b.i)
      .map((p) => p.image);
    used.push([...own, ...named].find((src) => !used.slice(-10).includes(src)));
  }
  return used;
}
