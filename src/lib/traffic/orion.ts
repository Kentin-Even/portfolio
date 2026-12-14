// Topologie du moteur dérivée du contenu Orion : mêmes identifiants et supports, aucune liste recopiée.
import { links, nodes, ROOT, routeLinks, routeNodes } from "#/content/orion";
import { toNetworkLinks } from "./topology";

export const orionSource = {
	nodes: [...nodes, ...routeNodes].map((n) => n.id),
	links: [...links, ...routeLinks],
	root: ROOT,
	gateway: "box",
};

export const orionLinks = toNetworkLinks(orionSource);
