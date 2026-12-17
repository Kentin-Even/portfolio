// Topologie du moteur dérivée du contenu Orion : mêmes identifiants et supports, aucune liste recopiée.
import { type HopRole, links, nodes, ROOT, routeLinks, routeNodes } from "#/content/orion";
import { capacityConfig } from "./config";
import { linkId, toNetworkLinks } from "./topology";
import type { NetworkLink } from "./types";
import { validateLinks } from "./validate";

export const orionSource = {
	nodes: [...nodes, ...routeNodes].map((n) => n.id),
	links: [...links, ...routeLinks],
	root: ROOT,
	gateway: "box",
};

/**
 * Liens partagés de la route (opérateur, Google), selon la fonction de leur extrémité aval.
 * Capacités et charges SUPPOSÉES : ordres de grandeur plausibles, aucune donnée publique ni mesure.
 * `peakLoad` : part de la capacité occupée à l'heure pleine par le trafic des autres abonnés.
 */
const transit: Record<HopRole, { capacityMbps: number; peakLoad: number }> = {
	olt: { capacityMbps: 10_000, peakLoad: 0.5 },
	collecte: { capacityMbps: 100_000, peakLoad: 0.55 },
	bng: { capacityMbps: 100_000, peakLoad: 0.6 },
	backbone: { capacityMbps: 400_000, peakLoad: 0.5 },
	border: { capacityMbps: 100_000, peakLoad: 0.8 }, // interconnexion opérateur – Google
	peering: { capacityMbps: 400_000, peakLoad: 0.45 },
	"google-core": { capacityMbps: 400_000, peakLoad: 0.4 },
};
const roles = new Map(routeNodes.map((n) => [n.id, n.role]));

/** Liens qui portent aussi le trafic des autres abonnés : toute la route, sauf l'accès olt → box, propre au foyer. */
export const transitLinks = toNetworkLinks(orionSource).flatMap(({ id, source, target }) => {
	const role = roles.get(target);
	return role ? [{ id, source, target, ...transit[role] }] : [];
});

export const orionLinks = toNetworkLinks(orionSource, {
	...capacityConfig,
	overrides: Object.fromEntries(
		transitLinks.map((l) => [l.id, { downloadMbps: l.capacityMbps, uploadMbps: l.capacityMbps }]),
	),
});

/** Destination logique « Internet » (sites, streaming…), distincte du DNS Google (`ROOT`). */
export const WEB = "web";
/** Point où le trafic Internet quitte la route du DNS : l'accès box → BNG reste partagé et compté une fois. */
export const WEB_ATTACH = "hop-2-0";

// shortcut: nœud logique hors du graphe affiché (aucun lien rendu), l'ajouter au contenu si la V2 doit le montrer.
const webLink: NetworkLink = {
	id: linkId(WEB, WEB_ATTACH),
	source: WEB,
	target: WEB_ATTACH,
	medium: "wired",
	downloadCapacityMbps: capacityConfig.byClass.access.downloadMbps,
	uploadCapacityMbps: capacityConfig.byClass.access.uploadMbps,
};

/** Liens Orion + accès logique à Internet : topologie à donner au moteur de trafic. */
export const orionTrafficLinks: readonly NetworkLink[] = [...orionLinks, webLink];
validateLinks(orionTrafficLinks);
