export type Link = readonly [from: string, to: string, medium?: "wired" | "wifi"];

/**
 * Parcours en largeur depuis la racine, sans traverser les nœuds en panne.
 * Renvoie nœud → parent (la racine → null) ; un nœud absent de la map est hors ligne.
 */
export function trace(
	links: readonly Link[],
	down: ReadonlySet<string>,
	root: string,
): Map<string, string | null> {
	const adjacent = new Map<string, string[]>();
	for (const [a, b] of links) {
		adjacent.set(a, [...(adjacent.get(a) ?? []), b]);
		adjacent.set(b, [...(adjacent.get(b) ?? []), a]);
	}
	const parent = new Map<string, string | null>();
	if (down.has(root)) return parent;
	parent.set(root, null);
	const queue = [root];
	for (const id of queue) {
		for (const next of adjacent.get(id) ?? []) {
			if (parent.has(next) || down.has(next)) continue;
			parent.set(next, id);
			queue.push(next);
		}
	}
	return parent;
}

/** Chemin de `id` jusqu'à la racine, `id` compris ; vide si `id` est hors ligne. */
export function pathToRoot(parent: ReadonlyMap<string, string | null>, id: string): string[] {
	const path: string[] = [];
	for (let node = parent.has(id) ? id : null; node; node = parent.get(node) ?? null) {
		path.push(node);
	}
	return path;
}
