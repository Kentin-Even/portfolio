import type { CapacityConfig } from "./types";

/** Seconde simulée maximale (exclue) : une journée. */
export const DAY_SECONDS = 86_400;

// Capacités fictives. Wi-Fi : plafonds simplifiés, sans simulation radio.
export const capacityConfig: CapacityConfig = {
	byClass: {
		access: { downloadMbps: 1000, uploadMbps: 500 },
		ethernet: { downloadMbps: 1000, uploadMbps: 1000 },
		wifi: { downloadMbps: 200, uploadMbps: 100 },
	},
	overrides: {},
};
