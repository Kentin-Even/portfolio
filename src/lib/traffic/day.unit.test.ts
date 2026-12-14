import { expect, test } from "vitest";
import { nodes } from "#/content/orion";
import { activePeriod, DNS_QUERY_ID, DNS_RESPONSE_ID, dayDemands, globalDemand } from "./day";
import { orionTrafficLinks } from "./orion";
import { dayPeriods, INTERNET_DESTINATION, TRANSITION_SECONDS, terminalWeights } from "./schedule";
import { validateDemands } from "./validate";

const H = 3600;
const SEED = 42;
const sum = (demands: { requestedMbps: number }[]) =>
	demands.reduce((s, d) => s + d.requestedMbps, 0);
const isDns = (id: string) => id === DNS_QUERY_ID || id === DNS_RESPONSE_ID;
const near = (value: number, target: number) => Math.abs(value / target - 1) <= 0.05 + 1e-9;

test.each(
	dayPeriods.map((p, i) => [p, dayPeriods[(i - 1 + dayPeriods.length) % dayPeriods.length]]),
)("frontière $0.name : début inclus, lissage sur dix minutes", (period, previous) => {
	const start = period.startHour * H;
	expect(activePeriod(start)).toEqual({ name: period.name, start, end: period.endHour * H });
	expect(activePeriod(start - 1 + (start === 0 ? 86_400 : 0)).name).toBe(previous.name);
	// À l'instant de bascule, la demande vaut encore celle de la plage précédente.
	const at = globalDemand(start, SEED);
	expect(near(at.downloadMbps, previous.downloadMbps)).toBe(true);
	expect(near(at.uploadMbps, previous.uploadMbps)).toBe(true);
	const settled = globalDemand(start + TRANSITION_SECONDS, SEED);
	expect(near(settled.downloadMbps, period.downloadMbps)).toBe(true);
	expect(near(settled.uploadMbps, period.uploadMbps)).toBe(true);
});

test("minuit : 23h59m59 et 00h00 sont continus", () => {
	const before = globalDemand(86_399, SEED).downloadMbps;
	const after = globalDemand(0, SEED).downloadMbps;
	expect(Math.abs(after - before)).toBeLessThan(0.5);
	expect(activePeriod(86_399).name).toBe("Retour au calme");
	expect(activePeriod(0).name).toBe("Veille nocturne");
});

test("même graine : revenir à 20h30 redonne les mêmes demandes, même après une avance rapide", () => {
	const t = 20.5 * H;
	const first = dayDemands(t, SEED);
	for (let s = 0; s < 86_400; s += 37) dayDemands(s, SEED);
	expect(dayDemands(t, SEED)).toEqual(first);
	expect(dayDemands(t, SEED + 1)).not.toEqual(first);
});

test("variation douce, bornée à ±5 %", () => {
	for (let s = 0; s < 86_400; s += 7) {
		const p = dayPeriods.find((d) => activePeriod(s).name === d.name);
		if (!p || s - p.startHour * H < TRANSITION_SECONDS) continue;
		const g = globalDemand(s, SEED);
		expect(near(g.downloadMbps, p.downloadMbps)).toBe(true);
		expect(near(g.uploadMbps, p.uploadMbps)).toBe(true);
		const next = globalDemand(s + 1, SEED);
		expect(Math.abs(next.downloadMbps - g.downloadMbps)).toBeLessThan(p.downloadMbps * 0.002);
	}
});

test("trafic de 03h inférieur à celui de 20h30", () => {
	expect(sum(dayDemands(3 * H, SEED))).toBeLessThan(sum(dayDemands(20.5 * H, SEED)));
});

test("conserve les totaux par sens, hors DNS", () => {
	const t = 15 * H + 123;
	const g = globalDemand(t, SEED);
	const demands = dayDemands(t, SEED).filter((d) => !isDns(d.id));
	expect(sum(demands.filter((d) => d.from === INTERNET_DESTINATION))).toBeCloseTo(g.downloadMbps);
	expect(sum(demands.filter((d) => d.to === INTERNET_DESTINATION))).toBeCloseTo(g.uploadMbps);
});

test("demandes valides, sans équipement de transit, avec un flux DNS identifiable", () => {
	const ids = new Set(orionTrafficLinks.flatMap((l) => [l.source, l.target]));
	const demands = dayDemands(20.5 * H, SEED);
	expect(() => validateDemands(demands, ids)).not.toThrow();
	const transit = new Set(
		nodes.filter((n) => ["internet", "box", "wifi"].includes(n.kind)).map((n) => n.id),
	);
	for (const id of Object.keys(terminalWeights)) {
		expect(ids.has(id)).toBe(true);
		expect(transit.has(id)).toBe(false);
	}
	expect(demands.filter((d) => isDns(d.id))).toHaveLength(2);
});

test("une panne supprime la demande du terminal sans la reporter", () => {
	const t = 21 * H;
	const all = dayDemands(t, SEED);
	const without = dayDemands(t, SEED, new Set(["pc 1"]));
	expect(without.some((d) => d.from === "pc 1" || d.to === "pc 1")).toBe(false);
	const lost = sum(all.filter((d) => d.from === "pc 1" || d.to === "pc 1"));
	expect(sum(without)).toBeCloseTo(sum(all) - lost);
	for (const d of without) expect(d).toEqual(all.find((a) => a.id === d.id));
});
