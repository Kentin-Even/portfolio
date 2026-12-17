// Topologie du moteur dérivée du contenu Orion : mêmes identifiants et supports, aucune liste recopiée.
import { links, nodes, ROOT, routeLinks, routeNodes } from "#/content/orion";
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

export const orionLinks = toNetworkLinks(orionSource);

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
