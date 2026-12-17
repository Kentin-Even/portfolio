// Particules des liens Orion : le sens dit la direction du trafic, la densité son débit livré.
// La vitesse est constante : elle ne traduit ni charge ni latence, et les particules ne comptent pas des paquets.

/** Réglages, en pixels CSS d'écran : à débit égal, même espacement quelle que soit la longueur du lien (sauf lien plus court que lui). */
export const PARTICLES = {
	/** Bornes de l'échelle logarithmique : sous `minMbps` (mais > 0) on garde la densité minimale. */
	minMbps: 0.1,
	maxMbps: 1000,
	/** Espacement le plus lâche (petit débit) et le plus serré (gros débit). */
	maxGapPx: 120,
	minGapPx: 18,
	/** Paliers de densité : un débit qui fluctue peu ne fait pas sauter les particules à chaque seconde. */
	levels: 6,
	speedPxPerSecond: 36,
	/** Écart latéral de chaque sens quand les deux coexistent. */
	lateralPx: 3,
	/** Fondu à chaque extrémité : une particule qui surgit ou disparaît d'un coup fait clignoter les liens courts. */
	fadePx: 8,
} as const;

export interface Point {
	x: number;
	y: number;
}
/** Position d'une particule et son orientation (radians) dans le sens du trafic. */
export interface Particle extends Point {
	angle: number;
	/** 0 aux extrémités du lien, 1 au-delà du fondu. */
	opacity: number;
}
export interface Flow {
	downloadMbps: number;
	uploadMbps: number;
}

/** Espacement en pixels pour un débit livré ; Infinity si rien ne passe. */
export function particleGap(mbps: number, config = PARTICLES): number {
	if (!(mbps > 0)) return Number.POSITIVE_INFINITY;
	const span = Math.log(config.maxMbps / config.minMbps);
	const t = Math.min(1, Math.max(0, Math.log(mbps / config.minMbps) / span));
	const level = Math.round(t * (config.levels - 1)) / (config.levels - 1);
	return config.maxGapPx * (config.minGapPx / config.maxGapPx) ** level;
}

/** Distances depuis le départ d'un segment de longueur `length` : fonction pure du chemin parcouru, sans état. */
export function particleOffsets(length: number, gap: number, travelled: number): number[] {
	if (!Number.isFinite(gap) || gap <= 0 || length <= 0) return [];
	const offsets: number[] = [];
	for (let d = ((travelled % gap) + gap) % gap; d < length; d += gap) offsets.push(d);
	return offsets;
}

/**
 * Particules d'un lien affiché de `from` (source, amont) à `to` (target, aval).
 * Descendant (réception) : source → target ; montant (envoi) : target → source.
 * `travelled` : pixels parcourus depuis le début de l'animation (0 = repères fixes).
 * `phase` : décalage propre au lien, en fraction d'espacement, pour que les liens ne battent pas à l'unisson.
 * `trim` : dégagement à chaque extrémité, pour ne pas passer sur les équipements.
 */
export function linkParticles(
	from: Point,
	to: Point,
	flow: Flow,
	travelled: number,
	trim: readonly [from: number, to: number] = [0, 0],
	phase = 0,
	config = PARTICLES,
): Particle[] {
	const dx = to.x - from.x;
	const dy = to.y - from.y;
	const full = Math.hypot(dx, dy);
	const length = full - trim[0] - trim[1];
	if (length <= 0) return [];
	const ux = dx / full;
	const uy = dy / full;
	const both = flow.downloadMbps > 0 && flow.uploadMbps > 0;
	const fade = Math.min(config.fadePx, length / 3);
	const lateral = both ? config.lateralPx : 0;
	const run = (mbps: number, sign: 1 | -1): Particle[] => {
		// Départ côté source pour le descendant, côté target pour le montant ; chaque sens d'un côté du trait.
		const start = sign === 1 ? trim[0] : trim[1];
		const sx = (sign === 1 ? from.x : to.x) + sign * ux * start - sign * uy * lateral;
		const sy = (sign === 1 ? from.y : to.y) + sign * uy * start + sign * ux * lateral;
		const angle = Math.atan2(sign * uy, sign * ux);
		// Espacement borné à la longueur : un lien court qui porte du trafic montre toujours une particule.
		if (!(mbps > 0)) return [];
		const gap = Math.min(length, particleGap(mbps, config));
		// Sens opposés en alternance : quand l'un s'efface sur un lien court, l'autre est au milieu.
		const shift = phase + (both && sign === -1 ? 0.5 : 0);
		return particleOffsets(length, gap, travelled + shift * gap).map((d) => ({
			x: sx + sign * ux * d,
			y: sy + sign * uy * d,
			angle,
			opacity: Math.min(1, d / fade, (length - d) / fade),
		}));
	};
	return [...run(flow.downloadMbps, 1), ...run(flow.uploadMbps, -1)];
}
