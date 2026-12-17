// Journée type Orion (V1) : courbe collective et poids fixes, sans profil par appareil.
// Débits en Mb/s, demandés avant toute limitation de capacité ; le flux DNS n'est pas compté ici.
import { ROOT } from "#/content/orion";
import { WEB } from "./orion";

/** Destination logique des demandes Internet globales. */
export const INTERNET_DESTINATION = WEB;
/** Résolveur visé par le flux DNS : le nœud DNS Google existant. */
export const DNS_SERVER = ROOT;

export interface DayPeriod {
	name: string;
	/** Heure de début incluse et de fin exclue, en heures depuis minuit. */
	startHour: number;
	endHour: number;
	downloadMbps: number;
	uploadMbps: number;
}

export const dayPeriods: readonly DayPeriod[] = [
	{ name: "Veille nocturne", startHour: 0, endHour: 6, downloadMbps: 5, uploadMbps: 3 },
	{ name: "Réveil", startHour: 6, endHour: 9, downloadMbps: 90, uploadMbps: 15 },
	{ name: "Matinée de travail", startHour: 9, endHour: 12, downloadMbps: 160, uploadMbps: 55 },
	{ name: "Pause déjeuner", startHour: 12, endHour: 14, downloadMbps: 240, uploadMbps: 20 },
	{ name: "Après-midi", startHour: 14, endHour: 18, downloadMbps: 180, uploadMbps: 45 },
	{ name: "Retour au domicile", startHour: 18, endHour: 20, downloadMbps: 420, uploadMbps: 60 },
	{ name: "Heure pleine", startHour: 20, endHour: 23, downloadMbps: 800, uploadMbps: 90 },
	{ name: "Retour au calme", startHour: 23, endHour: 24, downloadMbps: 60, uploadMbps: 10 },
];

/** Durée du lissage au début de chaque plage, en secondes. */
export const TRANSITION_SECONDS = 600;
/** Amplitude maximale de la variation déterministe (±5 %). */
export const VARIATION = 0.05;

/** Poids de répartition par terminal et par sens (≥ 0, normalisés par sens). Pas d'équipement de transit. */
export const terminalWeights: Readonly<Record<string, { download: number; upload: number }>> = {
	"living room tv": { download: 35, upload: 2 },
	"pc 1": { download: 20, upload: 25 },
	"pc 2": { download: 15, upload: 20 },
	"macbook air": { download: 15, upload: 15 },
	"iphone 1": { download: 12, upload: 8 },
	camera: { download: 1, upload: 28 },
	printer: { download: 1, upload: 1 },
	hue: { download: 1, upload: 1 },
};

/**
 * Trafic des autres abonnés : il suit la courbe de la journée, sans tomber sous `floor` la nuit
 * (des milliers de foyers ne s'arrêtent pas en même temps). `uploadRatio` : part montante du descendant.
 */
export const transitActivity = { floor: 0.25, uploadRatio: 0.25 };

/** Petit flux DNS (requête montante, réponse descendante), hors volumes du tableau. */
export const dnsFlow = { client: "macbook air", queryMbps: 0.02, responseMbps: 0.05 };
