import { DAY_SECONDS } from "./config";
import type { NetworkLink, SimulationInput, TrafficDemand } from "./types";

export function trafficError(message: string): never {
	throw new Error(`Orion trafic : ${message}`);
}

function assertPositive(value: number, label: string) {
	if (!Number.isFinite(value) || value <= 0)
		trafficError(`${label} doit être un nombre fini > 0 (${value})`);
}

function assertUnique(ids: Iterable<string>, label: string) {
	const seen = new Set<string>();
	for (const id of ids) {
		if (seen.has(id)) trafficError(`${label} dupliqué : ${id}`);
		seen.add(id);
	}
}

/** Identifiants uniques, extrémités distinctes, capacités finies et positives. */
export function validateLinks(links: readonly NetworkLink[]) {
	assertUnique(
		links.map((l) => l.id),
		"lien",
	);
	// Une même paire ne peut porter deux liens, quel que soit le sens.
	assertUnique(
		links.map((l) => [l.source, l.target].sort().join("\u0000")),
		"paire d'extrémités",
	);
	for (const l of links) {
		if (l.source === l.target) trafficError(`lien ${l.id} : boucle sur ${l.source}`);
		assertPositive(l.downloadCapacityMbps, `capacité descendante de ${l.id}`);
		assertPositive(l.uploadCapacityMbps, `capacité montante de ${l.id}`);
	}
}

/** Identifiants uniques, extrémités connues et distinctes, débit demandé fini et ≥ 0. */
export function validateDemands(demands: readonly TrafficDemand[], nodeIds: ReadonlySet<string>) {
	assertUnique(
		demands.map((d) => d.id),
		"demande",
	);
	for (const d of demands) {
		for (const end of [d.from, d.to]) {
			if (!nodeIds.has(end)) trafficError(`demande ${d.id} : extrémité absente ${end}`);
		}
		if (d.from === d.to) trafficError(`demande ${d.id} : source et destination identiques`);
		if (!Number.isFinite(d.requestedMbps) || d.requestedMbps < 0) {
			trafficError(`demande ${d.id} : débit demandé invalide (${d.requestedMbps})`);
		}
	}
}

/** Valide une entrée complète du moteur. `nodeIds` : par défaut, les extrémités des liens. */
export function validateSimulationInput(
	input: SimulationInput,
	nodeIds: ReadonlySet<string> = new Set(input.links.flatMap((l) => [l.source, l.target])),
) {
	const { simulatedSecond: s, seed } = input;
	if (!Number.isFinite(s) || s < 0 || s >= DAY_SECONDS)
		trafficError(`seconde simulée hors journée (${s})`);
	if (!Number.isSafeInteger(seed)) trafficError(`graine non entière (${seed})`);
	validateLinks(input.links);
	for (const id of input.down)
		if (!nodeIds.has(id)) trafficError(`nœud indisponible inconnu : ${id}`);
	validateDemands(input.demands, nodeIds);
}
