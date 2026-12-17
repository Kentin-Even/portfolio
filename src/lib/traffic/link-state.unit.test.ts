import { expect, test } from "vitest";
import { ROOT } from "#/content/orion";
import { DNS_QUERY_ID } from "./day";
import {
	LOAD_THRESHOLDS,
	linkState,
	linkTone,
	orionFrame,
	orionLinkStates,
	SNAPSHOT_SECOND,
} from "./link-state";
import { orionLinks, transitLinks } from "./orion";

test.each([
	[0, "normal", "line-strong"],
	[0.699, "normal", "line-strong"],
	[0.7, "high", "load-high"],
	[0.949, "high", "load-high"],
	[0.95, "saturated", "danger"],
	[1, "saturated", "danger"],
] as const)("utilisation %s → %s (%s)", (utilization, state, tone) => {
	expect(linkState(utilization, true)).toBe(state);
	expect(linkTone[linkState(utilization, true)]).toBe(tone);
});

test("l'indisponibilité prime sur la charge", () => {
	for (const u of [0, LOAD_THRESHOLDS.high, 1]) expect(linkState(u, false)).toBe("down");
	expect(linkTone.down).toBe("line");
});

test("instantané de 20 h 30 : un état par lien affiché, lien logique Internet ignoré", () => {
	const states = orionLinkStates(orionFrame(SNAPSHOT_SECOND, new Set()), new Set());
	expect([...states.keys()]).toEqual(orionLinks.map((l) => l.id));
	expect(states.has("web->hop-2-0")).toBe(false);
	expect([...states.values()]).not.toContain("down");
});

test("panne puis restauration de l'AP", () => {
	const at = (down: string[]) =>
		orionLinkStates(orionFrame(SNAPSHOT_SECOND, new Set(down)), new Set(down));
	const before = at([]);
	const failed = at(["ap"]);
	for (const id of ["box->ap", "ap->pc 1", "ap->pc 2"]) expect(failed.get(id)).toBe("down");
	expect(failed.get("box->iphone 1")).not.toBe("down");
	expect(at([])).toEqual(before);
});

test("panne de la box : tout l'aval devient indisponible, la route reste opérationnelle", () => {
	const states = orionLinkStates(orionFrame(SNAPSHOT_SECOND, new Set(["box"])), new Set(["box"]));
	for (const l of orionLinks) {
		const touchesHome = l.id === "olt->box" || l.source === "box" || l.source === "ap";
		expect(states.get(l.id) === "down").toBe(touchesHome);
	}
});

const delivered = (down: string[], id: string) =>
	orionFrame(SNAPSHOT_SECOND, new Set(down)).demands.find((d) => d.id === id)?.deliveredMbps ?? 0;
const boxDownload = (down: string[]) =>
	orionFrame(SNAPSHOT_SECOND, new Set(down)).links.find((l) => l.linkId === "olt->box")
		?.downloadMbps ?? 0;

test("couper l'AP retire les deux PC, laisse la TV active et réduit le débit de la box", () => {
	for (const id of ["pc 1:download", "pc 1:upload", "pc 2:download", "pc 2:upload"]) {
		expect(delivered([], id)).toBeGreaterThan(0);
		expect(delivered(["ap"], id)).toBe(0);
	}
	expect(delivered(["ap"], "living room tv:download")).toBe(
		delivered([], "living room tv:download"),
	);
	expect(delivered(["ap"], "living room tv:download")).toBeGreaterThan(0);
	expect(boxDownload(["ap"])).toBeLessThan(boxDownload([]));
	expect(boxDownload(["ap"])).toBeGreaterThan(0);
});

test("rétablir à heure fixe restitue exactement l'état initial", () => {
	const initial = orionFrame(SNAPSHOT_SECOND, new Set());
	orionFrame(SNAPSHOT_SECOND, new Set(["ap"]));
	expect(orionFrame(SNAPSHOT_SECOND, new Set())).toEqual(initial);
});

test("panne DNS seule : le flux DNS tombe, le trafic Internet et ses liens restent", () => {
	expect(delivered([ROOT], DNS_QUERY_ID)).toBe(0);
	expect(delivered([ROOT], "pc 1:download")).toBe(delivered([], "pc 1:download"));
	const states = orionLinkStates(orionFrame(SNAPSHOT_SECOND, new Set([ROOT])), new Set([ROOT]));
	for (const l of orionLinks)
		expect(states.get(l.id) === "down").toBe(l.source === ROOT || l.target === ROOT);
});

test("trafic des autres abonnés : chaque lien de la route est parcouru dans les deux sens, jour et nuit", () => {
	for (const second of [3 * 3600, SNAPSHOT_SECOND]) {
		const flows = new Map(orionFrame(second, new Set()).links.map((l) => [l.linkId, l]));
		for (const { id } of transitLinks) {
			expect(flows.get(id)?.downloadMbps).toBeGreaterThan(0);
			expect(flows.get(id)?.uploadMbps).toBeGreaterThan(0);
		}
	}
});

test("route à l'heure pleine : seule l'interconnexion est en forte charge, rien la nuit", () => {
	const high = (second: number) => {
		const states = orionLinkStates(orionFrame(second, new Set()), new Set());
		return transitLinks.map((l) => l.id).filter((id) => states.get(id) !== "normal");
	};
	expect(high(SNAPSHOT_SECOND)).toEqual(["hop-7-0->hop-6-0"]);
	expect(high(3 * 3600)).toEqual([]);
});

test("le trafic des autres abonnés n'emprunte pas l'accès du foyer", () => {
	const frame = orionFrame(SNAPSHOT_SECOND, new Set(["box"]));
	const flow = (id: string) => frame.links.find((l) => l.linkId === id)?.downloadMbps;
	expect(flow("olt->box")).toBe(0);
	expect(flow("collecte->olt")).toBeGreaterThan(0);
});
