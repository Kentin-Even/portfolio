import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createTimeline, formatTime, initialClock, TIME_JUMPS } from "./clock";

beforeEach(() => {
	vi.useFakeTimers();
});
afterEach(() => {
	vi.useRealTimers();
});

const at = (h: number, m = 0, s = 0) => h * 3600 + m * 60 + s;

test("à l'arrêt par défaut sur 20:30 : le temps réel ne fait rien avancer", () => {
	const t = createTimeline();
	vi.advanceTimersByTime(10_000);
	expect(t.state()).toEqual(initialClock);
	expect(t.running()).toBe(false);
	expect(formatTime(t.state().second)).toBe("20:30");
});

test("lecture ×60 : une seconde réelle = une minute simulée, notifiée à 1 Hz", () => {
	const t = createTimeline();
	const seen: number[] = [];
	t.subscribe((s) => seen.push(s.second));
	t.play();
	vi.advanceTimersByTime(500);
	expect(t.state().second).toBe(at(20, 30, 30)); // interpolé entre deux ticks
	vi.advanceTimersByTime(2500);
	expect(t.state().second).toBe(at(20, 33));
	expect(seen).toEqual([at(20, 30), at(20, 31), at(20, 32), at(20, 33)]);
});

test("pause : l'heure est figée", () => {
	const t = createTimeline();
	t.play();
	vi.advanceTimersByTime(2000);
	t.pause();
	vi.advanceTimersByTime(60_000);
	expect(t.state()).toMatchObject({ second: at(20, 32), playing: false });
});

test("changement de vitesse en lecture : le temps déjà écoulé garde l'ancienne vitesse", () => {
	const t = createTimeline();
	t.play();
	vi.advanceTimersByTime(1000);
	t.setSpeed(360);
	vi.advanceTimersByTime(1000);
	t.setSpeed(1);
	vi.advanceTimersByTime(1000);
	expect(t.state().second).toBe(at(20, 30) + 60 + 360 + 1);
});

test("saut à une minute : immédiat, sans lancer la lecture", () => {
	const t = createTimeline();
	const night = TIME_JUMPS.find((j) => j.label === "Nuit")?.second ?? -1;
	t.seek(night);
	vi.advanceTimersByTime(5000);
	expect(t.state()).toMatchObject({ second: at(3), playing: false });
	expect(formatTime(t.state().second)).toBe("03:00");
});

test("passage à minuit : 23:59:59 puis 00:00:00", () => {
	const t = createTimeline({ second: at(23, 59, 59), playing: true, speed: 1 });
	vi.advanceTimersByTime(1000);
	expect(t.state().second).toBe(0);
	expect(formatTime(t.state().second)).toBe("00:00");
});

test("manipulation : avance suspendue puis lecture rétablie, sans rattrapage", () => {
	const t = createTimeline();
	t.play();
	t.hold("drag");
	expect(t.running()).toBe(false);
	t.seek(at(10));
	vi.advanceTimersByTime(5000);
	expect(t.state().second).toBe(at(10));
	t.release("drag");
	vi.advanceTimersByTime(1000);
	expect(t.state()).toMatchObject({ second: at(10, 1), playing: true });
});

test("onglet masqué pendant une manipulation : il faut lever les deux suspensions", () => {
	const t = createTimeline();
	t.play();
	t.hold("drag");
	t.hold("hidden");
	t.release("drag");
	vi.advanceTimersByTime(60_000);
	expect(t.state().second).toBe(at(20, 30));
	t.release("hidden");
	vi.advanceTimersByTime(1000);
	expect(t.state().second).toBe(at(20, 31));
});

test("manipulation en pause : reste en pause", () => {
	const t = createTimeline();
	t.hold("drag");
	t.release("drag");
	vi.advanceTimersByTime(3000);
	expect(t.state()).toEqual(initialClock);
});
