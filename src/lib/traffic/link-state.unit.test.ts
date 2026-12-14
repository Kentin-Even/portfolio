import { expect, test } from "vitest";
import {
	LOAD_THRESHOLDS,
	linkState,
	linkTone,
	orionFrame,
	orionLinkStates,
	SNAPSHOT_SECOND,
} from "./link-state";
import { orionLinks } from "./orion";

test.each([
	[0, "normal", "line-strong"],
	[0.699, "normal", "line-strong"],
	[0.7, "high", "accent"],
	[0.949, "high", "accent"],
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
