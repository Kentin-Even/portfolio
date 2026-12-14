import { type Link, pathToRoot, trace } from "#/lib/network";
import { capacityConfig } from "./config";
import type { CapacityConfig, LinkClass, NetworkLink } from "./types";
import { trafficError, validateLinks } from "./validate";

export interface TopologySource {
	/** Identifiants de tous les nœuds connus. */
	nodes: readonly string[];
	/** Liens non orientés, tels que déclarés dans le contenu (support absent = filaire). */
	links: readonly Link[];
	/** Racine amont (Internet). */
	root: string;
	/** Passerelle locale : les liens entre elle et la racine sont l'accès Internet. */
	gateway: string;
}

export const linkId = (source: string, target: string) => `${source}->${target}`;

/**
 * Oriente chaque lien de l'amont vers l'aval (le plus proche de la racine devient `source`,
 * quel que soit l'ordre déclaré ; à égalité, l'ordre déclaré) et lui attribue sa capacité.
 */
export function toNetworkLinks(
	{ nodes, links, root, gateway }: TopologySource,
	config: CapacityConfig = capacityConfig,
): NetworkLink[] {
	const known = new Set(nodes);
	if (known.size !== nodes.length) {
		trafficError(`nœud dupliqué : ${nodes.find((n, i) => nodes.indexOf(n) !== i)}`);
	}
	for (const id of [root, gateway, ...links.flatMap(([a, b]) => [a, b] as const)]) {
		if (!known.has(id)) trafficError(`extrémité absente : ${id}`);
	}
	const parent = trace(links, new Set(), root);
	const depth = (id: string) => {
		if (!parent.has(id)) trafficError(`nœud injoignable depuis ${root} : ${id}`);
		return pathToRoot(parent, id).length;
	};
	const gatewayDepth = depth(gateway);

	const result = links.map(([a, b, medium = "wired"]): NetworkLink => {
		const [source, target] = depth(b) < depth(a) ? [b, a] : [a, b];
		const cls: LinkClass =
			medium === "wifi" ? "wifi" : depth(target) <= gatewayDepth ? "access" : "ethernet";
		const id = linkId(source, target);
		const { downloadMbps, uploadMbps } = { ...config.byClass[cls], ...config.overrides[id] };
		return {
			id,
			source,
			target,
			medium,
			downloadCapacityMbps: downloadMbps,
			uploadCapacityMbps: uploadMbps,
		};
	});
	validateLinks(result);
	const ids = new Set(result.map((l) => l.id));
	for (const id of Object.keys(config.overrides)) {
		if (!ids.has(id)) trafficError(`surcharge pour un lien inconnu : ${id}`);
	}
	return result;
}
