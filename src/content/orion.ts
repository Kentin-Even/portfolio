// Étude de cas Orion. Schéma simplifié de mon réseau local domestique : aucune donnée SFR
// (DESIGN.md §7.2). Pas d'accord de l'opérateur : ne publier ni chiffre interne ni récit d'incident.
import type { Link } from "#/lib/network";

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
	/** Autre nom reconnu par la recherche. */
	alias?: string;
	/** Position en pourcentage du cadre. */
	x: number;
	y: number;
};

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
	{ id: ROOT, label: "DNS Google", kind: "internet", x: 50, y: 7 },
	{ id: "box", label: "Box", kind: "box", x: 50, y: 64 },
	{ id: "ap", label: "Boîtier Asus", alias: "AP Asus", kind: "wifi", x: column(0), y: 80 },
	{
		id: "living room tv",
		label: "TV",
		kind: "tv",
		x: column(1),
		y: 80,
	},
	{ id: "iphone 1", label: "iPhone", kind: "phone", x: column(2), y: 80 },
	{
		id: "macbook air",
		label: "MacBook Air",
		kind: "laptop",
		x: column(3),
		y: 80,
	},
	{ id: "printer", label: "Imprimante", kind: "printer", x: column(4), y: 80 },
	{ id: "hue", label: "Pont Hue", kind: "hue", x: column(5), y: 80 },
	{ id: "camera", label: "Caméra", kind: "camera", x: column(6), y: 80 },
	{ id: "pc 1", label: "PC", kind: "pc", x: column(0), y: 93 },
	{ id: "pc 2", label: "PC 2", kind: "pc", x: column(1), y: 93 },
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
	shortLabel: string;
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
	shortLabel: role === "olt" ? "Accès fibre supposé" : "Collecte supposée",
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
		shortLabel: list.length > 1 ? `Étape ${hop} (passage ${j + 1})` : `Étape ${hop}`,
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

type Block = { title?: string; text: string };
type Section = { title: string; blocks: Block[]; details?: { summary: string; blocks: Block[] } };

const sections: Section[] = [
	{
		title: "Contexte",
		blocks: [
			{
				text: "Chez SFR, les équipes de supervision, de conception et de support interviennent sur les réseaux mobiles et les connexions des entreprises. Toutes ont besoin d'une vue d'ensemble à jour pour comprendre comment les équipements dépendent les uns des autres.",
			},
		],
	},
	{
		title: "Problème",
		blocks: [
			{
				text: "Quand plusieurs équipements cessent de répondre en même temps, lequel faut-il examiner en premier ? Avant Orion, les ingénieurs devaient croiser des schémas statiques et plusieurs outils pour retrouver les connexions entre ces équipements et remonter à l'origine de la panne.",
			},
		],
	},
	{
		title: "Solution",
		blocks: [
			{
				title: "Une carte pour explorer le réseau",
				text: "J'ai développé une interface qui permet de passer d'une vue du réseau national au détail d'un équipement. Les ingénieurs peuvent voir à quoi il est relié, consulter sa charge et repérer les liaisons proches de la saturation.",
			},
			{
				title: "Les données derrière la carte",
				text: "J'ai développé la partie serveur qui rassemble les connexions entre les équipements, leur état et les mesures d'utilisation. Si un incident est déjà terminé, les ingénieurs peuvent revenir à l'heure où il s'est produit pour voir ce qui a changé.",
			},
			{
				title: "Le trajet d'une connexion entre deux sites",
				text: "Par quels équipements passent les données entre deux bureaux d'une entreprise ? Comme un GPS qui compare plusieurs itinéraires, le calcul que j'ai intégré à Orion propose un chemin en fonction des règles du réseau.",
			},
			{
				title: "Une carte plus rapide",
				text: "Afficher le réseau à l'échelle nationale demandait de charger un grand volume de données. Avec un collègue, j'ai proposé puis réalisé une migration de l'application pour réduire le temps d'attente et fluidifier la navigation.",
			},
		],
		details: {
			summary: "Les choix techniques",
			blocks: [
				{
					title: "Affichage",
					text: "Dans l'application React, j'ai utilisé Ogma (WebGL) pour visualiser les connexions sous forme de graphe et Leaflet pour situer les équipements sur une carte géographique.",
				},
				{
					title: "Topologie et historique",
					text: "ClickHouse conserve les données de routage, les états des équipements et les mesures de charge des processeurs et des interfaces réseau. Un traitement actualise le graphe Neo4j pour qu'il reflète le dernier état connu du réseau.",
				},
				{
					title: "Serveur",
					text: "Côté serveur, en TypeScript sur Node.js, j'ai écrit les requêtes Cypher exécutées via le pilote Neo4j et interrogé les données historiques avec le client ClickHouse. L'application utilise aussi PostgreSQL.",
				},
				{
					title: "Calcul du chemin d'un VPN d'entreprise",
					text: "J'ai intégré l'algorithme de Dijkstra sur une partie du graphe Neo4j. Les métriques de routage servent de poids : le chemin retenu est le moins coûteux, pas forcément celui qui traverse le moins d'équipements.",
				},
				{
					title: "Migration",
					text: "À deux, nous avons migré l'application de Next.js vers TanStack Start pour répondre aux problèmes de performance sur les grands graphes.",
				},
				{
					title: "Tests et intégration continue",
					text: "J'ai écrit des tests unitaires, d'intégration et de bout en bout avec Vitest et Playwright, notamment pour vérifier l'affichage des graphes Ogma. GitLab CI exécute ces tests automatiquement.",
				},
			],
		},
	},
];

export const orion = {
	title: "Orion",
	lead: "Orion est un jumeau numérique du réseau télécom de SFR : sa carte interactive montre les équipements, leurs connexions et leur dernier état connu. Pendant mon alternance, j'ai développé l'application web qui permet aux ingénieurs d'explorer le réseau, de surveiller son fonctionnement et d'analyser les incidents.",
	role: "Développeur full-stack",
	period: "2024 – 2026",
	context: "Alternance chez SFR",
	stack: [
		"TypeScript",
		"React",
		"Node.js",
		"Next.js",
		"TanStack Start",
		"Ogma",
		"Leaflet",
		"Neo4j",
		"ClickHouse",
		"PostgreSQL",
	],
	/** Pont entre la démo domestique et le projet professionnel. */
	bridge: [
		"À la maison, quelques appareils suffisent pour comprendre comment une panne peut en affecter d'autres. À l'échelle d'un réseau national, ces dépendances sont bien plus difficiles à repérer.",
		"J'ai créé cette démonstration avec Sigma pour illustrer le principe d'Orion.",
	],
	sections,
	results:
		"Les ingénieurs disposent désormais d'une vue d'ensemble du réseau national. Ils peuvent retrouver un équipement, suivre une connexion et analyser un incident dans la même interface. Après la migration, les grandes cartes se chargent plus vite et la navigation est plus fluide.",
};
