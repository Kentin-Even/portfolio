import { defineConfig } from "@playwright/test";

// E2E_PORT : tester à côté d'un serveur de dev déjà ouvert sur 3000 (défaut inchangé).
const port = Number(process.env.E2E_PORT ?? 3000);
const url = `http://localhost:${port}`;

export default defineConfig({
	testDir: "e2e",
	use: { baseURL: url },
	webServer: {
		command: `pnpm exec vite dev --port ${port} --strictPort`,
		url,
		reuseExistingServer: !process.env.CI,
	},
});
