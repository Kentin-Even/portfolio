// État affiché d'un lien Orion : la couleur dit la pression sur la capacité (utilisation), jamais le débit brut.
import { ROOT } from "#/content/orion";
import { trace } from "#/lib/network";
import { dayDemands, transitDemands } from "./day";
import { propagate, type TrafficFrame } from "./engine";
import { orionLinks, orionTrafficLinks, WEB } from "./orion";

/** Graine de la démo : constante, pour qu'une même seconde donne toujours le même réseau. */
export const DEMO_SEED = 2026;
/** Instantané de référence à l'heure pleine : 20 h 30. */
export const SNAPSHOT_SECOND = 20 * 3600 + 30 * 60;
/** Seuils d'utilisation, inclusifs à gauche : 0,7 est déjà une forte charge. */
export const LOAD_THRESHOLDS = { high: 0.7, saturated: 0.95 } as const;

export type LinkState = "down" | "normal" | "high" | "saturated";

/** Token de couleur (DESIGN.md §7.2, exception du graphe Orion) de chaque état. */
export const linkTone: Record<LinkState, "line" | "line-strong" | "load-high" | "danger"> = {
	down: "line",
	normal: "line-strong",
	high: "load-high",
	saturated: "danger",
};

/** Indisponibilité d'abord, puis charge. */
export function linkState(utilization: number, available: boolean): LinkState {
	if (!available) return "down";
	if (utilization >= LOAD_THRESHOLDS.saturated) return "saturated";
	if (utilization >= LOAD_THRESHOLDS.high) return "high";
	return "normal";
}

const trafficPairs = orionTrafficLinks.map((l) => [l.source, l.target] as const);

/** Trafic du foyer et des autres abonnés à une seconde simulée, nœuds en panne retirés. */
export function orionFrame(
	simulatedSecond: number,
	down: ReadonlySet<string>,
	seed: number = DEMO_SEED,
): TrafficFrame {
	return propagate({
		simulatedSecond,
		seed,
		links: orionTrafficLinks,
		down,
		demands: [
			...dayDemands(simulatedSecond, seed, down),
			...transitDemands(simulatedSecond, seed, down),
		],
	});
}

/**
 * État de chaque lien affiché, par identifiant `source->target` (le lien logique vers Internet est ignoré).
 * Indisponible : une extrémité en panne ou sans chemin ni vers le DNS ni vers Internet
 * (une panne du DNS seule ne rend pas indisponibles les liens qui portent encore le trafic Internet).
 */
export function orionLinkStates(
	frame: TrafficFrame,
	down: ReadonlySet<string>,
): Map<string, LinkState> {
	const reachable = new Set([
		...trace(trafficPairs, down, ROOT).keys(),
		...trace(trafficPairs, down, WEB).keys(),
	]);
	const utilization = new Map(frame.links.map((l) => [l.linkId, l.utilization]));
	return new Map(
		orionLinks.map((l) => [
			l.id,
			linkState(utilization.get(l.id) ?? 0, reachable.has(l.source) && reachable.has(l.target)),
		]),
	);
}
