// Contrats du moteur de trafic Orion. Unités : Mb/s décimaux, secondes simulées depuis minuit,
// latence en ms, utilisation et pertes entre 0 et 1. Une métrique absente (undefined) n'est pas un zéro.
import type { Link } from "#/lib/network";

export type Medium = NonNullable<Link[2]>;

/** Lien orienté de l'amont (`source`, côté racine) vers l'aval (`target`). Descendant = source → target. */
export interface NetworkLink {
	id: string;
	source: string;
	target: string;
	medium: Medium;
	downloadCapacityMbps: number;
	uploadCapacityMbps: number;
}

/** Demande unidirectionnelle de `from` vers `to`. */
export interface TrafficDemand {
	id: string;
	from: string;
	to: string;
	requestedMbps: number;
}

export interface TrafficSnapshot {
	linkId: string;
	downloadMbps: number;
	uploadMbps: number;
	utilization: number;
	latencyMs?: number;
	packetLoss?: number;
}

export interface SimulationFrame {
	simulatedSecond: number;
	links: readonly TrafficSnapshot[];
}

/** Entrée complète d'un calcul : une même entrée doit produire le même instantané. */
export interface SimulationInput {
	simulatedSecond: number;
	seed: number;
	links: readonly NetworkLink[];
	/** Nœuds indisponibles. */
	down: ReadonlySet<string>;
	demands: readonly TrafficDemand[];
}

/** Signature du moteur : fonction pure, sans React, Sigma ni appel réseau. */
export type TrafficEngine = (input: SimulationInput) => SimulationFrame;

export interface Capacity {
	downloadMbps: number;
	uploadMbps: number;
}

/** Classe de capacité d'un lien : accès Internet (côté opérateur), Ethernet ou Wi-Fi. */
export type LinkClass = "access" | "ethernet" | "wifi";

export interface CapacityConfig {
	byClass: Record<LinkClass, Capacity>;
	/** Surcharge par identifiant de lien (`source->target`). */
	overrides: Readonly<Record<string, Partial<Capacity>>>;
}
