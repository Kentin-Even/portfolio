import { expect, test } from "vitest";
import { ROOT } from "#/content/orion";
import { propagate } from "./engine";
import { orionTrafficLinks, WEB } from "./orion";
import type { NetworkLink, SimulationInput, TrafficDemand } from "./types";

const ACCESS = ["olt->box", "collecte->olt", "hop-2-0->collecte"];
const DNS_BRANCH = orionTrafficLinks
	.filter((l) => /^(hop-[3-9]|hop-10|internet)/.test(l.id))
	.map((l) => l.id);

const demand = (id: string, from: string, to: string, requestedMbps: number): TrafficDemand => ({
	id,
	from,
	to,
	requestedMbps,
});

const run = (demands: TrafficDemand[], down: string[] = [], links = orionTrafficLinks) =>
	propagate({ simulatedSecond: 0, seed: 1, links, down: new Set(down), demands });

const link = (frame: ReturnType<typeof run>, id: string) => {
	const found = frame.links.find((l) => l.linkId === id);
	if (!found) throw new Error(`lien absent : ${id}`);
	return found;
};

const home = [
	demand("pc1", WEB, "pc 1", 200),
	demand("pc2", WEB, "pc 2", 100),
	demand("tv", WEB, "living room tv", 50),
];

test("agrège les flux sans double comptage via l'AP et la box, hors branche DNS", () => {
	const frame = run(home);
	expect(link(frame, "box->ap").downloadMbps).toBe(300);
	for (const id of ACCESS) expect(link(frame, id).downloadMbps).toBe(350);
	expect(link(frame, "web->hop-2-0").downloadMbps).toBe(350);
	expect(DNS_BRANCH.length).toBeGreaterThan(0);
	for (const id of DNS_BRANCH)
		expect(link(frame, id)).toMatchObject({ downloadMbps: 0, uploadMbps: 0 });
	expect(frame.demands.map((d) => d.deliveredMbps)).toEqual([200, 100, 50]);
});

test("une requête DNS emprunte la route du traceroute, une seule branche parallèle", () => {
	const frame = run([demand("dns", "pc 1", ROOT, 1)]);
	const hops = frame.demands[0].path.map((h) => h.linkId);
	expect(hops).toContain("internet->hop-9-0");
	expect(frame.links.filter((l) => l.uploadMbps > 0)).toHaveLength(hops.length);
	expect(link(frame, "internet->hop-9-0").uploadMbps).toBe(1);
});

const tiny: NetworkLink[] = [
	{
		id: "web->box",
		source: "web",
		target: "box",
		medium: "wired",
		downloadCapacityMbps: 100,
		uploadCapacityMbps: 100,
	},
	{
		id: "box->a",
		source: "box",
		target: "a",
		medium: "wired",
		downloadCapacityMbps: 1000,
		uploadCapacityMbps: 1000,
	},
	{
		id: "box->b",
		source: "box",
		target: "b",
		medium: "wired",
		downloadCapacityMbps: 1000,
		uploadCapacityMbps: 1000,
	},
];

test("limite proportionnellement sur tout le trajet", () => {
	const frame = run([demand("a", "web", "a", 80), demand("b", "web", "b", 120)], [], tiny);
	expect(frame.demands.map((d) => d.deliveredMbps)).toEqual([40, 60]);
	expect(link(frame, "box->a").downloadMbps).toBe(40);
	expect(link(frame, "box->b").downloadMbps).toBe(60);
	expect(link(frame, "web->box")).toMatchObject({
		downloadMbps: 100,
		utilization: 1,
		requestedDownloadMbps: 200,
	});
});

test("un échange local reste sur le LAN", () => {
	const frame = run([demand("print", "macbook air", "printer", 50)]);
	expect(frame.demands[0].path.map((h) => h.linkId)).toEqual(["box->macbook air", "box->printer"]);
	for (const id of ACCESS) expect(link(frame, id).utilization).toBe(0);
});

test("un flux montant seul peut saturer un lien", () => {
	const frame = run([demand("up", "pc 1", WEB, 800)]);
	expect(link(frame, "olt->box")).toMatchObject({
		uploadMbps: 500,
		downloadMbps: 0,
		utilization: 1,
	});
	expect(frame.demands[0].deliveredMbps).toBe(500);
});

test("aucun débit négatif, non fini ou supérieur à la capacité", () => {
	const frame = run([...home, demand("up", "pc 2", WEB, 3000), demand("x", "hue", "camera", 999)]);
	for (const l of frame.links) {
		const capacity = orionTrafficLinks.find((n) => n.id === l.linkId);
		for (const [v, max] of [
			[l.downloadMbps, capacity?.downloadCapacityMbps],
			[l.uploadMbps, capacity?.uploadCapacityMbps],
		] as const) {
			expect(Number.isFinite(v) && v >= 0 && v <= (max ?? 0)).toBe(true);
		}
		expect(l.utilization).toBeLessThanOrEqual(1);
	}
});

test("un nœud indisponible coupe les chemins qui le traversent", () => {
	const frame = run(home, ["ap"]);
	expect(frame.demands.map((d) => d.deliveredMbps)).toEqual([0, 0, 50]);
	expect(frame.demands[0].path).toEqual([]);
	expect(link(frame, "box->ap").downloadMbps).toBe(0);
	for (const id of ACCESS) expect(link(frame, id).downloadMbps).toBe(50);
});

test("une panne DNS seule ne coupe pas les flux Internet", () => {
	const frame = run([...home, demand("dns", "pc 1", ROOT, 1)], [ROOT]);
	expect(frame.demands.map((d) => d.deliveredMbps)).toEqual([200, 100, 50, 0]);
});

test("une même entrée produit le même instantané", () => {
	const input: SimulationInput = {
		simulatedSecond: 3600,
		seed: 7,
		links: orionTrafficLinks,
		down: new Set(["hop-8-0"]),
		demands: [...home, demand("dns", "pc 2", ROOT, 2)],
	};
	expect(propagate(input)).toEqual(propagate(input));
});

test("refuse une entrée invalide", () => {
	expect(() => run([demand("x", "pc 1", "inconnu", 1)])).toThrow(/extrémité absente/);
});

test("route de secours : un saut en panne est contourné, une couche entière coupe le flux", () => {
	const dns = [demand("dns", "pc 1", ROOT, 1)];
	const hops = (down: string[]) => run(dns, down).demands[0].path.map((h) => h.linkId);
	expect(hops([])).toContain("hop-8-0->hop-7-0");
	const backup = run(dns, ["hop-8-0"]).demands[0];
	expect(backup.deliveredMbps).toBe(1);
	expect(backup.path.map((h) => h.linkId)).toContain("hop-8-1->hop-7-0");
	expect(run(dns, ["hop-8-0", "hop-8-1"]).demands[0]).toMatchObject({
		deliveredMbps: 0,
		path: [],
	});
});

test("chemins mémoïsés par ensemble de pannes, recalculés quand il change", () => {
	const path = (down: string[]) => run(home, down).demands[0].path;
	const initial = path([]);
	// Même disponibilité (ordre d'insertion indifférent) : chemin réutilisé tel quel.
	expect(path([])).toBe(initial);
	expect(run(home, ["hue", "ap"]).demands[0].path).toBe(run(home, ["ap", "hue"]).demands[0].path);
	expect(path(["ap"])).toEqual([]);
	// Restauration : nouveau calcul, même résultat qu'avant la panne.
	expect(path([])).not.toBe(initial);
	expect(path([])).toEqual(initial);
});
