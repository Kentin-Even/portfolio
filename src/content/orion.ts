// Étude de cas Orion. Le réseau est FICTIF (réseau local domestique) : aucune donnée SFR
// (DESIGN.md §7.2). Les textes marqués TODO sont à relire et à compléter avec des faits vrais.
import type { Link } from "#/lib/network";

export type Category = "reseau" | "postes" | "peripheriques";
export type Kind =
	| "internet"
	| "box"
	| "wifi"
	| "switch"
	| "nas"
	| "phone"
	| "laptop"
	| "tv"
	| "pc"
	| "printer"
	| "camera";

export type NetNode = {
	id: string;
	label: string;
	kind: Kind;
	category: Category;
	/** Position dans un repère 800 × 480. */
	x: number;
	y: number;
};

export const categories: { id: Category; label: string }[] = [
	{ id: "reseau", label: "Réseau" },
	{ id: "postes", label: "Postes" },
	{ id: "peripheriques", label: "Périphériques" },
];

export const kindLabel: Record<Kind, string> = {
	internet: "Internet",
	box: "Routeur",
	wifi: "Point d'accès",
	switch: "Commutateur",
	nas: "Stockage réseau",
	phone: "Téléphone",
	laptop: "Ordinateur portable",
	tv: "Télévision",
	pc: "Ordinateur fixe",
	printer: "Imprimante",
	camera: "Caméra",
};

export const ROOT = "internet";

export const nodes: NetNode[] = [
	{ id: "internet", label: "Internet", kind: "internet", category: "reseau", x: 400, y: 50 },
	{ id: "box", label: "Box", kind: "box", category: "reseau", x: 400, y: 160 },
	{ id: "wifi", label: "Borne Wi-Fi", kind: "wifi", category: "reseau", x: 200, y: 270 },
	{ id: "switch", label: "Switch", kind: "switch", category: "reseau", x: 600, y: 270 },
	{ id: "nas", label: "NAS", kind: "nas", category: "peripheriques", x: 720, y: 140 },
	{ id: "phone", label: "Smartphone", kind: "phone", category: "postes", x: 80, y: 400 },
	{ id: "laptop", label: "Portable", kind: "laptop", category: "postes", x: 200, y: 410 },
	{ id: "tv", label: "TV salon", kind: "tv", category: "postes", x: 320, y: 400 },
	{ id: "pc", label: "PC bureau", kind: "pc", category: "postes", x: 480, y: 400 },
	{
		id: "printer",
		label: "Imprimante",
		kind: "printer",
		category: "peripheriques",
		x: 610,
		y: 410,
	},
	{ id: "camera", label: "Caméra", kind: "camera", category: "peripheriques", x: 740, y: 400 },
];

// Le NAS est relié à la box et au switch : sa panne n'est pas celle du switch (chemin redondant).
export const links: Link[] = [
	["internet", "box"],
	["box", "wifi"],
	["box", "switch"],
	["box", "nas"],
	["switch", "nas"],
	["wifi", "phone"],
	["wifi", "laptop"],
	["wifi", "tv"],
	["switch", "pc"],
	["switch", "printer"],
	["switch", "camera"],
];

export const orion = {
	title: "Orion",
	lead: "Une application web qui représente un réseau comme un graphe : on le visualise, on le filtre, et on mesure l'impact d'une panne avant qu'elle ne se produise.", // TODO: relire
	role: "Développeur full-stack",
	period: "2024 – 2026",
	context: "Alternance, direction réseau d'un opérateur",
	stack: ["TypeScript", "React", "Neo4j", "ClickHouse"], // TODO: garder uniquement ce qui est utilisé dans Orion
	sections: [
		{
			title: "Contexte",
			text: "Un réseau d'opérateur compte un très grand nombre d'équipements reliés entre eux. Les équipes avaient besoin d'une vue d'ensemble qui reste lisible.", // TODO: relire
		},
		{
			title: "Problème",
			text: "Trouver un équipement, comprendre ce qui en dépend et savoir ce qu'une panne entraîne demandait de croiser plusieurs outils.", // TODO: relire
		},
		{
			title: "Solution",
			text: "Orion modélise le réseau comme un graphe : équipements en nœuds, liaisons en arêtes. Le même graphe sert à la visualisation, à la recherche et au calcul d'impact : un équipement est joignable s'il existe un chemin jusqu'à la racine qui évite les pannes.",
		},
	],
	results:
		"Un seul outil pour visualiser le réseau, retrouver un équipement et mesurer l'impact d'une panne.", // TODO: ajouter des chiffres vrais et attribuables
};
