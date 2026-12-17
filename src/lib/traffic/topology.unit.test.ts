import { expect, test } from "vitest";
import { links, routeLinks } from "#/content/orion";
import { capacityConfig } from "./config";
import { orionLinks, orionSource } from "./orion";
import { toNetworkLinks } from "./topology";

const find = (id: string) => orionLinks.find((l) => l.id === id);

test("convertit chaque lien Orion, orienté de l'amont vers l'aval", () => {
	expect(orionLinks).toHaveLength(links.length + routeLinks.length);
	expect(find("box->ap")).toMatchObject({
		medium: "wired",
		downloadCapacityMbps: 1000,
		uploadCapacityMbps: 1000,
	});
	expect(find("ap->pc 1")).toMatchObject({ medium: "wired" });
	expect(find("box->iphone 1")).toMatchObject({
		medium: "wifi",
		downloadCapacityMbps: 200,
		uploadCapacityMbps: 100,
	});
});

test("les liens sans support explicite (route opérateur) sont filaires ; accès du foyer et liens partagés ont leur capacité", () => {
	// routeLinks déclare [box, olt] : l'orientation ne dépend pas de cet ordre.
	expect(routeLinks[0]).toEqual(["box", "olt"]);
	expect(find("box->olt")).toBeUndefined();
	expect(find("olt->box")).toMatchObject({
		medium: "wired",
		downloadCapacityMbps: 1000,
		uploadCapacityMbps: 500,
	});
	expect(find("hop-9-0->internet")).toBeUndefined();
	expect(find("internet->hop-9-0")).toMatchObject({
		medium: "wired",
		uploadCapacityMbps: 400_000,
	});
});

test("une même entrée produit le même résultat", () => {
	expect(toNetworkLinks(orionSource)).toEqual(toNetworkLinks(orionSource));
});

test("surcharge de capacité par lien, sans toucher au moteur", () => {
	const config = { ...capacityConfig, overrides: { "box->ap": { uploadMbps: 300 } } };
	expect(toNetworkLinks(orionSource, config).find((l) => l.id === "box->ap")).toMatchObject({
		downloadCapacityMbps: 1000,
		uploadCapacityMbps: 300,
	});
});

const small = { nodes: ["internet", "box", "pc"], root: "internet", gateway: "box" };

test.each([
	["nœud dupliqué", { ...small, nodes: [...small.nodes, "pc"], links: [] }],
	[
		"lien dupliqué",
		{
			...small,
			links: [
				["internet", "box"],
				["box", "pc"],
				["pc", "box"],
			] as const,
		},
	],
	[
		"extrémité absente",
		{
			...small,
			links: [
				["internet", "box"],
				["box", "nas"],
			] as const,
		},
	],
	["nœud injoignable", { ...small, links: [["internet", "box"]] as const, gateway: "pc" }],
])("refuse : %s", (_, source) => {
	expect(() => toNetworkLinks(source)).toThrow(/Orion trafic/);
});

test.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])("refuse une capacité %s", (value) => {
	const config = { ...capacityConfig, overrides: { "box->pc": { downloadMbps: value } } };
	const source = {
		...small,
		links: [
			["internet", "box"],
			["box", "pc"],
		] as const,
	};
	expect(() => toNetworkLinks(source, config)).toThrow(/capacité/);
});

test("refuse une surcharge visant un lien inconnu", () => {
	const config = { ...capacityConfig, overrides: { "x->y": { downloadMbps: 10 } } };
	expect(() => toNetworkLinks(orionSource, config)).toThrow(/lien inconnu/);
});
