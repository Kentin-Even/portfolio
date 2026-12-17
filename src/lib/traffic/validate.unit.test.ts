import { expect, test } from "vitest";
import { orionLinks } from "./orion";
import { createRandom } from "./random";
import type { SimulationInput } from "./types";
import { validateLinks, validateSimulationInput } from "./validate";

const input: SimulationInput = {
	simulatedSecond: 8 * 3600,
	seed: 42,
	links: orionLinks,
	down: new Set(["ap"]),
	demands: [{ id: "d1", from: "internet", to: "pc 1", requestedMbps: 50 }],
};

test("accepte une entrée valide", () => {
	expect(() => validateSimulationInput(input)).not.toThrow();
});

test.each<[string, Partial<SimulationInput>]>([
	["seconde négative", { simulatedSecond: -1 }],
	["seconde hors journée", { simulatedSecond: 86_400 }],
	["seconde non finie", { simulatedSecond: Number.NaN }],
	["graine non entière", { seed: 1.5 }],
	["indisponibilité inconnue", { down: new Set(["nas"]) }],
	["demande dupliquée", { demands: [input.demands[0], input.demands[0]] }],
	["demande vers une extrémité absente", { demands: [{ ...input.demands[0], to: "nas" }] }],
	["débit négatif", { demands: [{ ...input.demands[0], requestedMbps: -1 }] }],
	[
		"débit non fini",
		{ demands: [{ ...input.demands[0], requestedMbps: Number.POSITIVE_INFINITY }] },
	],
])("refuse : %s", (_, patch) => {
	expect(() => validateSimulationInput({ ...input, ...patch })).toThrow(/Orion trafic/);
});

test("refuse un identifiant de lien dupliqué et une boucle", () => {
	expect(() => validateLinks([orionLinks[0], orionLinks[0]])).toThrow(/dupliqué/);
	expect(() => validateLinks([{ ...orionLinks[0], target: orionLinks[0].source }])).toThrow(
		/boucle/,
	);
});

test("le générateur à graine est reproductible", () => {
	const draw = (seed: number) => Array.from({ length: 5 }, createRandom(seed));
	expect(draw(7)).toEqual(draw(7));
	expect(draw(7)).not.toEqual(draw(8));
	expect(draw(7).every((x) => x >= 0 && x < 1)).toBe(true);
});
