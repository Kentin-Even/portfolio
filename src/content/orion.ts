// Étude de cas Orion. Schéma simplifié de mon réseau local domestique : aucune donnée SFR
// (DESIGN.md §7.2). Les textes marqués TODO sont à relire et à compléter avec des faits vrais.
import type { Link } from "#/lib/network";

export type Category = "reseau";
export type Kind =
	| "internet"
	| "box"
	| "wifi"
	| "tv"
	| "pc"
	| "phone"
	| "laptop"
	| "printer"
	| "hue"
	| "camera";

export type NetNode = {
	id: string;
	label: string;
	kind: Kind;
	category: Category;
	/** Position en pourcentage du cadre. */
	x: number;
	y: number;
};

export const categories: { id: Category; label: string }[] = [{ id: "reseau", label: "Réseau" }];

export const kindLabel: Record<Kind, string> = {
	internet: "Internet",
	box: "Routeur",
	wifi: "Point d'accès",
	tv: "Télévision",
	pc: "PC",
	phone: "Téléphone",
	laptop: "Ordinateur portable",
	printer: "Imprimante",
	hue: "Pont Hue",
	camera: "Caméra",
};

export const ROOT = "internet";

// Une colonne par branche de la box ; le PC dépend du point d'accès.
const column = (index: number) => ((index + 0.5) * 100) / 7;
export const nodes: NetNode[] = [
	{ id: ROOT, label: "DNS Google", kind: "internet", category: "reseau", x: 50, y: 7 },
	{ id: "box", label: "Box", kind: "box", category: "reseau", x: 50, y: 64 },
	{ id: "ap", label: "AP Asus", kind: "wifi", category: "reseau", x: column(0), y: 80 },
	{
		id: "living room tv",
		label: "TV",
		kind: "tv",
		category: "reseau",
		x: column(1),
		y: 80,
	},
	{ id: "iphone 1", label: "iPhone", kind: "phone", category: "reseau", x: column(2), y: 80 },
	{
		id: "macbook air",
		label: "MacBook Air",
		kind: "laptop",
		category: "reseau",
		x: column(3),
		y: 80,
	},
	{ id: "printer", label: "Imprimante", kind: "printer", category: "reseau", x: column(4), y: 80 },
	{ id: "hue", label: "Pont Hue", kind: "hue", category: "reseau", x: column(5), y: 80 },
	{ id: "camera", label: "Caméra", kind: "camera", category: "reseau", x: column(6), y: 80 },
	{ id: "pc 1", label: "PC", kind: "pc", category: "reseau", x: column(0), y: 93 },
	{ id: "pc 2", label: "PC 2", kind: "pc", category: "reseau", x: column(1), y: 93 },
];

// Les deux PC passent par l'AP. La route box → DNS est filaire par défaut.
export const links: Link[] = [
	["box", "ap", "wired"],
	["ap", "pc 1", "wired"],
	["ap", "pc 2", "wired"],
	["box", "living room tv", "wifi"],
	["box", "iphone 1", "wifi"],
	["box", "macbook air", "wifi"],
	["box", "printer", "wifi"],
	["box", "hue", "wired"],
	["box", "camera", "wifi"],
];

/**
 * Fonction SUPPOSÉE de chaque équipement, d'après l'architecture type d'un accès fibre (FTTH) grand public :
 * box → OLT → réseau de collecte (couche 2) → BNG → backbone IP/MPLS → routeur de bordure (ASBR)
 * → interconnexion avec Google (peering) → réseau Google → 8.8.8.8 (anycast).
 * Seuls les routeurs IP décrémentent le TTL : l'OLT et la collecte, en couche 2, n'apparaissent jamais au traceroute.
 */
export type HopRole =
	| "olt" // terminal de ligne optique (PON) : couche 2, invisible
	| "collecte" // agrège les OLT jusqu'au BNG, transport couche 2 : invisible
	| "bng" // termine la session abonné, premier routeur IP visible
	| "backbone" // cœur IP/MPLS de l'opérateur, gros routeurs de transit
	| "border" // bordure de l'opérateur (ASBR), sortie vers les autres réseaux
	| "peering" // premier routeur Google, sur le lien d'interconnexion
	| "google-core"; // réseau interne Google jusqu'au résolveur

export const roleLabel: Record<HopRole, string> = {
	olt: "OLT",
	collecte: "Collecte",
	bng: "BNG",
	backbone: "Backbone",
	border: "Bordure (ASBR)",
	peering: "Peering Google",
	"google-core": "Réseau Google",
};

// Route RÉELLE (traceroute -a -n 8.8.8.8 depuis le réseau local) : saut 1 = la box, saut 10 = 8.8.8.8.
// Plusieurs IP pour un saut = routes parallèles ; aucune IP = routeur qui ne répond pas.
export const hops: { as: number | null; ips: string[]; role: HopRole }[] = [
	{ as: 5410, ips: ["176.160.192.2"], role: "bng" }, // saut 2
	{ as: 5410, ips: ["62.34.3.165"], role: "backbone" },
	{ as: 5410, ips: ["62.34.2.155"], role: "backbone" },
	{ as: 5410, ips: ["212.194.171.2"], role: "backbone" },
	{ as: null, ips: [], role: "border" }, // saut 6
	{ as: 15169, ips: ["142.250.175.198"], role: "peering" },
	{ as: 15169, ips: ["108.170.255.151", "108.170.255.223"], role: "google-core" },
	{ as: 15169, ips: ["72.14.237.93", "66.249.94.83", "142.251.49.137"], role: "google-core" }, // saut 9
];
/** La box (saut 1) + les sauts intermédiaires + 8.8.8.8. */
export const HOP_COUNT = hops.length + 2;

/** `tag` : libellé court affiché sur le graphe. */
export type RouteNode = {
	id: string;
	label: string;
	tag: string;
	role: HopRole;
	/** AS propriétaire ; null = inconnu (routeur anonyme ou invisible au traceroute). */
	as: number | null;
	x: number;
	y: number;
};

// Équipements de couche 2 entre la box et le BNG : ils ne décrémentent pas le TTL, absents du traceroute.
const hidden: RouteNode[] = (["olt", "collecte"] as const).map((role, i) => ({
	id: role,
	label: `${roleLabel[role]} (supposé, invisible au traceroute)`,
	tag: `${roleLabel[role]} ?`,
	role,
	as: null,
	x: 50,
	y: 56.5 - i * 4.5,
}));
const layers: RouteNode[][] = hops.map(({ as, ips, role }, i) => {
	const hop = i + 2;
	const list = ips.length ? ips : [null];
	return list.map((ip, j) => ({
		id: `hop-${hop}-${j}`,
		label: `${roleLabel[role]} : ${ip ? `${ip} (AS${as})` : `saut ${hop} anonyme`}`,
		tag: String(hop),
		role,
		as,
		x: 50 + (j - (list.length - 1) / 2) * 14,
		y: 52 - (i + 1) * 4.5,
	}));
});
export const routeNodes = [...hidden, ...layers.flat()];
// traceroute ne dit pas quel routeur d'un saut parle à quel routeur du suivant : on les relie tous.
const ids = [
	["box"],
	...hidden.map((n) => [n.id]),
	...layers.map((l) => l.map((n) => n.id)),
	[ROOT],
];
export const routeLinks: Link[] = ids
	.slice(1)
	.flatMap((layer, i) => ids[i].flatMap((a) => layer.map((b): Link => [a, b])));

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
