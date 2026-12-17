import { describe, expect, test } from "vitest";
import { linkParticles, PARTICLES, particleGap, particleOffsets } from "./particles";

const from = { x: 0, y: 0 };
const to = { x: 240, y: 0 };
const trim = [10, 30] as const;

describe("particleGap", () => {
	test("débit nul ou invalide : aucune particule", () => {
		expect(particleGap(0)).toBe(Number.POSITIVE_INFINITY);
		expect(particleGap(-1)).toBe(Number.POSITIVE_INFINITY);
		expect(particleGap(Number.NaN)).toBe(Number.POSITIVE_INFINITY);
	});
	test("échelle log bornée : un tout petit flux reste visible, un énorme ne dépasse pas la densité max", () => {
		expect(particleGap(0.001)).toBe(PARTICLES.maxGapPx);
		expect(particleGap(1e6)).toBeCloseTo(PARTICLES.minGapPx);
		expect(particleGap(1)).toBeGreaterThan(particleGap(100));
	});
	test("paliers : un débit qui varie peu garde le même espacement", () => {
		expect(particleGap(50)).toBe(particleGap(52));
	});
});

describe("particleOffsets", () => {
	test("espacement régulier, indépendant de la longueur", () => {
		expect(particleOffsets(100, 30, 0)).toEqual([0, 30, 60, 90]);
		expect(particleOffsets(400, 30, 0).slice(0, 4)).toEqual([0, 30, 60, 90]);
	});
	test("déterministe : même distance parcourue, mêmes positions (périodique)", () => {
		expect(particleOffsets(100, 30, 10)).toEqual([10, 40, 70]);
		expect(particleOffsets(100, 30, 10 + 30 * 7)).toEqual(particleOffsets(100, 30, 10));
	});
});

describe("linkParticles", () => {
	test("descendant seul : de la source vers la cible, sur le trait", () => {
		const ps = linkParticles(from, to, { downloadMbps: 10, uploadMbps: 0 }, 0, trim);
		expect(ps.length).toBeGreaterThan(0);
		for (const p of ps) {
			expect(p.angle).toBe(0);
			expect(p.y).toBeCloseTo(0);
		}
		expect(ps[0].x).toBe(10);
		expect(Math.max(...ps.map((p) => p.x))).toBeLessThan(to.x - 30);
		const later = linkParticles(from, to, { downloadMbps: 10, uploadMbps: 0 }, 5, trim);
		expect(later[0].x).toBeGreaterThan(ps[0].x);
	});
	test("montant seul : de la cible vers la source", () => {
		const ps = linkParticles(from, to, { downloadMbps: 0, uploadMbps: 10 }, 0, trim);
		expect(ps.length).toBeGreaterThan(0);
		for (const p of ps) {
			expect(Math.abs(p.angle)).toBeCloseTo(Math.PI);
			expect(p.y).toBeCloseTo(0);
		}
		expect(ps[0].x).toBe(to.x - 30);
		const later = linkParticles(from, to, { downloadMbps: 0, uploadMbps: 10 }, 5, trim);
		expect(later[0].x).toBeLessThan(ps[0].x);
	});
	test("deux sens : décalés de part et d'autre du trait, densité propre à chaque sens", () => {
		const ps = linkParticles(from, to, { downloadMbps: 500, uploadMbps: 0.5 }, 0);
		const down = ps.filter((p) => p.angle === 0);
		const up = ps.filter((p) => p.angle !== 0);
		expect(down.every((p) => p.y === PARTICLES.lateralPx)).toBe(true);
		expect(up.every((p) => p.y === -PARTICLES.lateralPx)).toBe(true);
		expect(down.length).toBeGreaterThan(up.length);
	});
	test("débit nul dans les deux sens : rien", () => {
		expect(linkParticles(from, to, { downloadMbps: 0, uploadMbps: 0 }, 42)).toEqual([]);
	});
	test("à débit égal, même espacement sur un lien court ou long", () => {
		const short = linkParticles(from, to, { downloadMbps: 10, uploadMbps: 0 }, 0);
		const long = linkParticles(from, { x: 0, y: 1000 }, { downloadMbps: 10, uploadMbps: 0 }, 0);
		expect(short[1].x - short[0].x).toBeCloseTo(long[1].y - long[0].y);
	});
	test("lien plus court que l'espacement : une particule par sens, à tout instant", () => {
		for (let travelled = 0; travelled < 200; travelled += 7) {
			const ps = linkParticles(
				from,
				{ x: 20, y: 0 },
				{ downloadMbps: 0.05, uploadMbps: 0.02 },
				travelled,
			);
			expect(ps).toHaveLength(2);
		}
	});
	test("lien court : aucun saut d'opacité aux extrémités, jamais vide", () => {
		const opacities = (travelled: number) =>
			linkParticles(from, { x: 25, y: 0 }, { downloadMbps: 1e5, uploadMbps: 1e5 }, travelled).map(
				(p) => p.opacity,
			);
		const sum = (values: number[]) => values.reduce((s, v) => s + v, 0);
		for (let travelled = 0; travelled < 100; travelled += 0.6) {
			const now = opacities(travelled);
			expect(Math.max(...now)).toBeGreaterThan(0.5);
			// Une image à 60 i/s : 0,6 px. La visibilité totale varie par petites touches.
			expect(Math.abs(sum(opacities(travelled + 0.6)) - sum(now))).toBeLessThan(0.35);
		}
	});
	test("lien plus court que les marges : rien", () => {
		expect(
			linkParticles(from, { x: 10, y: 0 }, { downloadMbps: 10, uploadMbps: 10 }, 0, [5, 5]),
		).toEqual([]);
	});
});
