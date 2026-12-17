// Générateur de demandes de la journée type : fonction pure de (seconde, graine, pannes), sans état cumulé.
import { DAY_SECONDS } from "./config";
import { transitLinks } from "./orion";
import { createRandom } from "./random";
import {
	type DayPeriod,
	DNS_SERVER,
	dayPeriods,
	dnsFlow,
	INTERNET_DESTINATION,
	TRANSITION_SECONDS,
	terminalWeights,
	transitActivity,
	VARIATION,
} from "./schedule";
import type { TrafficDemand } from "./types";
import { trafficError } from "./validate";

const HOUR = 3600;
const DAY_MINUTES = DAY_SECONDS / 60;

/** Identifiants du flux DNS, à repérer dans les demandes. */
export const DNS_QUERY_ID = "dns:query";
export const DNS_RESPONSE_ID = "dns:response";

export interface ActivePeriod {
	name: string;
	/** Bornes en secondes simulées : début inclus, fin exclue. */
	start: number;
	end: number;
}

const wrap = (second: number) => ((second % DAY_SECONDS) + DAY_SECONDS) % DAY_SECONDS;

function periodIndex(second: number) {
	const s = wrap(second);
	return dayPeriods.findIndex((p) => s >= p.startHour * HOUR && s < p.endHour * HOUR);
}

/** Plage active à une seconde simulée (nom et bornes). */
export function activePeriod(second: number): ActivePeriod {
	const p = dayPeriods[periodIndex(second)];
	return { name: p.name, start: p.startHour * HOUR, end: p.endHour * HOUR };
}

type Direction = "downloadMbps" | "uploadMbps";

// Bruit dans [-1, 1] propre à (graine, minute, sens) : aucune dépendance aux instants précédents.
function noise(seed: number, minute: number, dir: number) {
	const m = ((minute % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
	return createRandom(seed ^ Math.imul(m * 2 + dir + 1, 0x9e3779b1))() * 2 - 1;
}

function level(second: number, seed: number, key: Direction) {
	const s = wrap(second);
	const i = periodIndex(s);
	const current: DayPeriod = dayPeriods[i];
	const previous = dayPeriods[(i - 1 + dayPeriods.length) % dayPeriods.length];
	const t = Math.min(1, (s - current.startHour * HOUR) / TRANSITION_SECONDS);
	const base = previous[key] + (current[key] - previous[key]) * t;
	const minute = Math.floor(s / 60);
	const f = (s - minute * 60) / 60;
	const dir = key === "downloadMbps" ? 0 : 1;
	const n = noise(seed, minute, dir) * (1 - f) + noise(seed, minute + 1, dir) * f;
	return base * (1 + VARIATION * n);
}

/** Demande Internet globale (descendant / montant) avant panne et limitation, hors DNS. */
export function globalDemand(second: number, seed: number) {
	return {
		downloadMbps: level(second, seed, "downloadMbps"),
		uploadMbps: level(second, seed, "uploadMbps"),
	};
}

function shares(key: "download" | "upload") {
	const entries = Object.entries(terminalWeights).map(([id, w]) => [id, w[key]] as const);
	const total = entries.reduce((sum, [, w]) => sum + w, 0);
	if (entries.some(([, w]) => !Number.isFinite(w) || w < 0) || !(total > 0))
		trafficError(`poids ${key} invalides`);
	return entries.map(([id, w]) => [id, w / total] as const);
}

/**
 * Demandes d'une seconde simulée : descendant = Internet → terminal, montant = terminal → Internet,
 * plus le flux DNS. Un nœud indisponible perd ses demandes, sans report sur les voisins.
 */
export function dayDemands(
	second: number,
	seed: number,
	down: ReadonlySet<string> = new Set(),
): TrafficDemand[] {
	const total = globalDemand(second, seed);
	const demands: TrafficDemand[] = [];
	for (const [id, share] of shares("download"))
		demands.push({
			id: `${id}:download`,
			from: INTERNET_DESTINATION,
			to: id,
			requestedMbps: total.downloadMbps * share,
		});
	for (const [id, share] of shares("upload"))
		demands.push({
			id: `${id}:upload`,
			from: id,
			to: INTERNET_DESTINATION,
			requestedMbps: total.uploadMbps * share,
		});
	demands.push(
		{ id: DNS_QUERY_ID, from: dnsFlow.client, to: DNS_SERVER, requestedMbps: dnsFlow.queryMbps },
		{
			id: DNS_RESPONSE_ID,
			from: DNS_SERVER,
			to: dnsFlow.client,
			requestedMbps: dnsFlow.responseMbps,
		},
	);
	return demands.filter((d) => !down.has(d.from) && !down.has(d.to));
}

const peakDownloadMbps = Math.max(...dayPeriods.map((p) => p.downloadMbps));

/** Trafic des autres abonnés : deux demandes locales (une par sens) sur chaque lien partagé de la route. */
export function transitDemands(
	second: number,
	seed: number,
	down: ReadonlySet<string> = new Set(),
): TrafficDemand[] {
	const { floor, uploadRatio } = transitActivity;
	const activity = floor + (1 - floor) * (level(second, seed, "downloadMbps") / peakDownloadMbps);
	return transitLinks
		.filter((l) => !down.has(l.source) && !down.has(l.target))
		.flatMap(({ id, source, target, capacityMbps, peakLoad }) => {
			const requestedMbps = capacityMbps * peakLoad * activity;
			return [
				{ id: `transit:${id}:download`, from: source, to: target, requestedMbps },
				{
					id: `transit:${id}:upload`,
					from: target,
					to: source,
					requestedMbps: requestedMbps * uploadRatio,
				},
			];
		});
}
