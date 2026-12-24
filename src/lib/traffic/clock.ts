// Horloge de la timeline : avance par temps réel écoulé (jamais au nombre d'images), recalcul au plus à 1 Hz.
import { DAY_SECONDS } from "./config";

/** Vitesses : secondes simulées par seconde réelle. */
export const SPEEDS = [1, 60, 360] as const;
export type Speed = (typeof SPEEDS)[number];
/** ×60 : une seconde réelle = une minute simulée. */
export const DEFAULT_SPEED: Speed = 60;
/** Cadence réelle des ticks en lecture : une notification, donc un calcul métier, par seconde au plus. */
export const TICK_MS = 1000;
/** Raccourcis : de simples sauts temporels, pas des scénarios. */
export const TIME_JUMPS = [
	{ label: "Nuit", second: 3 * 3600 },
	{ label: "Matin", second: 7 * 3600 + 30 * 60 },
	{ label: "Télétravail", second: 10 * 3600 },
	{ label: "Soirée", second: 20 * 3600 + 30 * 60 },
] as const;

export interface ClockState {
	/** Seconde simulée dans [0, DAY_SECONDS), fractionnaire en lecture. */
	second: number;
	playing: boolean;
	speed: Speed;
}

/** Midi : aucune liaison chargée, pour que la panne simulée soit le seul écart visible. */
export const START_SECOND = 12 * 3600;

/** Pas de démarrage automatique : vue initiale figée à midi. */
export const initialClock: ClockState = {
	second: START_SECOND,
	playing: false,
	speed: DEFAULT_SPEED,
};

/** Après 23:59:59, on reprend à 00:00. */
export const wrapSecond = (second: number) => ((second % DAY_SECONDS) + DAY_SECONDS) % DAY_SECONDS;

/** État après `elapsedMs` millisecondes réelles ; une horloge en pause ne bouge pas. */
export function advance(state: ClockState, elapsedMs: number): ClockState {
	if (!state.playing || elapsedMs <= 0) return state;
	return { ...state, second: wrapSecond(state.second + (elapsedMs / 1000) * state.speed) };
}

const pad = (n: number) => String(n).padStart(2, "0");
/** HH:mm d'une seconde simulée. */
export function formatTime(second: number): string {
	const s = Math.floor(wrapSecond(second));
	return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}`;
}

export interface Timeline {
	/** État à l'instant présent, interpolé entre deux ticks (pour les particules, à chaque image). */
	state(): ClockState;
	/** Le temps avance-t-il ? Faux en pause, pendant une manipulation ou onglet masqué. */
	running(): boolean;
	play(): void;
	pause(): void;
	toggle(): void;
	setSpeed(speed: Speed): void;
	/** Saut immédiat, sans changer lecture/pause. */
	seek(second: number): void;
	/** Suspend l'avance pour une raison (« drag », « hidden ») sans toucher à lecture/pause. */
	hold(reason: string): void;
	/** Lève la suspension ; l'absence n'est pas rattrapée. */
	release(reason: string): void;
	/** Appelé à chaque changement et à chaque tick (≤ 1 Hz). Renvoie la désinscription. */
	subscribe(listener: (state: ClockState) => void): () => void;
}

export function createTimeline(
	initial: ClockState = initialClock,
	now: () => number = () => Date.now(),
): Timeline {
	let state = initial;
	let at = now();
	let timer: ReturnType<typeof setInterval> | undefined;
	const holds = new Set<string>();
	const listeners = new Set<(state: ClockState) => void>();

	const running = () => state.playing && holds.size === 0;
	const current = () => (running() ? advance(state, now() - at) : state);
	const emit = () => {
		for (const listener of listeners) listener(state);
	};
	// Fige d'abord le temps écoulé sous l'ancien régime, applique le changement, puis réarme le tick.
	const change = (mutate: () => void) => {
		state = current();
		mutate();
		at = now();
		clearInterval(timer);
		timer = running()
			? setInterval(() => {
					state = current();
					at = now();
					emit();
				}, TICK_MS)
			: undefined;
		emit();
	};

	return {
		state: current,
		running,
		play: () => change(() => (state = { ...state, playing: true })),
		pause: () => change(() => (state = { ...state, playing: false })),
		toggle: () => change(() => (state = { ...state, playing: !state.playing })),
		setSpeed: (speed) => change(() => (state = { ...state, speed })),
		seek: (second) => change(() => (state = { ...state, second: wrapSecond(second) })),
		hold: (reason) => change(() => holds.add(reason)),
		release: (reason) => change(() => holds.delete(reason)),
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
}
