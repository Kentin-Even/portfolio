// Propagation des demandes de bout en bout : un chemin par demande, limitation proportionnelle
// par lien et par sens, puis agrégation des débits livrés.
import type {
	NetworkLink,
	SimulationFrame,
	SimulationInput,
	TrafficDemand,
	TrafficEngine,
	TrafficSnapshot,
} from "./types";
import { validateSimulationInput } from "./validate";

/** Sens de parcours d'un lien : `down` = source → target (vers l'aval), `up` = target → source. */
export type Direction = "down" | "up";

export interface Hop {
	linkId: string;
	direction: Direction;
}

/** Instantané d'un lien, avec les demandes cumulées avant limitation. */
export interface LinkFlow extends TrafficSnapshot {
	requestedDownloadMbps: number;
	requestedUploadMbps: number;
}

/** Sort d'une demande : `path` vide = aucun chemin disponible, rien n'est livré. */
export interface DemandFlow {
	id: string;
	requestedMbps: number;
	deliveredMbps: number;
	path: readonly Hop[];
}

export interface TrafficFrame extends SimulationFrame {
	links: readonly LinkFlow[];
	demands: readonly DemandFlow[];
}

type Edge = { next: string; link: NetworkLink; direction: Direction };

function adjacency(links: readonly NetworkLink[], down: ReadonlySet<string>) {
	const adjacent = new Map<string, Edge[]>();
	const add = (from: string, edge: Edge) =>
		adjacent.set(from, [...(adjacent.get(from) ?? []), edge]);
	for (const link of links) {
		if (down.has(link.source) || down.has(link.target)) continue;
		add(link.source, { next: link.target, link, direction: "down" });
		add(link.target, { next: link.source, link, direction: "up" });
	}
	// Voisins triés : à coût égal (nombre de sauts), le chemin choisi est stable.
	for (const edges of adjacent.values()) edges.sort((a, b) => (a.next < b.next ? -1 : 1));
	return adjacent;
}

/** Plus court chemin en sauts (parcours en largeur) ; vide si une extrémité est en panne ou isolée. */
function route(adjacent: ReadonlyMap<string, Edge[]>, { from, to }: TrafficDemand): Hop[] {
	const via = new Map<string, Edge & { prev: string }>();
	const queue = [from];
	for (const id of queue) {
		if (id === to) break;
		for (const edge of adjacent.get(id) ?? []) {
			if (edge.next === from || via.has(edge.next)) continue;
			via.set(edge.next, { ...edge, prev: id });
			queue.push(edge.next);
		}
	}
	const path: Hop[] = [];
	for (let node = to; via.has(node); ) {
		const { link, direction, prev } = via.get(node) as Edge & { prev: string };
		path.unshift({ linkId: link.id, direction });
		node = prev;
	}
	return path;
}

type Routes = { down: string; adjacent: Map<string, Edge[]>; paths: Map<string, readonly Hop[]> };
// Chemins mémoïsés par topologie (référence du tableau `links`) et par ensemble `down` : ils ne sont
// recalculés qu'au changement de topologie ou de disponibilité, jamais à chaque seconde ou image.
// shortcut: un tableau de liens muté sur place garde ses anciens chemins, en passer un nouveau si la topologie change.
const routeCache = new WeakMap<readonly NetworkLink[], Routes>();

function routesFor(links: readonly NetworkLink[], down: ReadonlySet<string>) {
	const downKey = [...down].sort().join("\n");
	let cached = routeCache.get(links);
	if (cached?.down !== downKey) {
		cached = { down: downKey, adjacent: adjacency(links, down), paths: new Map() };
		routeCache.set(links, cached);
	}
	const { adjacent, paths } = cached;
	return (demand: TrafficDemand) => {
		const k = `${demand.from}\n${demand.to}`;
		let path = paths.get(k);
		if (!path) {
			path = route(adjacent, demand);
			paths.set(k, path);
		}
		return path;
	};
}

const key = ({ linkId, direction }: Hop) => `${direction}:${linkId}`;

/**
 * Moteur de trafic V1. Facteur d'un sens de lien = min(1, capacité / demande totale) ; chaque demande
 * reçoit le plus petit facteur de son chemin. Approximation proportionnelle : la capacité laissée libre
 * par une demande limitée ailleurs n'est pas redistribuée.
 */
export function propagate(input: SimulationInput): TrafficFrame {
	validateSimulationInput(input);
	const pathOf = routesFor(input.links, input.down);
	const capacity = new Map<string, number>();
	for (const l of input.links) {
		capacity.set(`down:${l.id}`, l.downloadCapacityMbps);
		capacity.set(`up:${l.id}`, l.uploadCapacityMbps);
	}

	const routed = input.demands.map((d) => ({ demand: d, path: pathOf(d) }));
	const requested = new Map<string, number>();
	for (const { demand, path } of routed) {
		for (const hop of path)
			requested.set(key(hop), (requested.get(key(hop)) ?? 0) + demand.requestedMbps);
	}
	const factor = (k: string) => {
		const total = requested.get(k) ?? 0;
		return total > 0 ? Math.min(1, (capacity.get(k) ?? 0) / total) : 1;
	};

	const delivered = new Map<string, number>();
	const demands = routed.map(({ demand, path }): DemandFlow => {
		const f = path.length ? Math.min(...path.map((hop) => factor(key(hop)))) : 0;
		const deliveredMbps = demand.requestedMbps * f;
		for (const hop of path) delivered.set(key(hop), (delivered.get(key(hop)) ?? 0) + deliveredMbps);
		return { id: demand.id, requestedMbps: demand.requestedMbps, deliveredMbps, path };
	});

	const links = input.links.map((l): LinkFlow => {
		// Bornage contre l'arrondi flottant : la somme des parts livrées vaut au plus la capacité.
		const downloadMbps = Math.min(l.downloadCapacityMbps, delivered.get(`down:${l.id}`) ?? 0);
		const uploadMbps = Math.min(l.uploadCapacityMbps, delivered.get(`up:${l.id}`) ?? 0);
		return {
			linkId: l.id,
			downloadMbps,
			uploadMbps,
			utilization: Math.max(
				downloadMbps / l.downloadCapacityMbps,
				uploadMbps / l.uploadCapacityMbps,
			),
			requestedDownloadMbps: requested.get(`down:${l.id}`) ?? 0,
			requestedUploadMbps: requested.get(`up:${l.id}`) ?? 0,
		};
	});

	return { simulatedSecond: input.simulatedSecond, links, demands };
}

export const trafficEngine: TrafficEngine = propagate;
