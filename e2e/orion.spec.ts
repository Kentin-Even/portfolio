import { expect, type Page, test } from "@playwright/test";

// Rendu WebGL réel de Sigma : on lit les pixels d'une capture de l'écran, pas les attributs du graphe.
// Les particules (canvas 2D superposé) sont masquées pendant la mesure pour ne lire que la liaison.

const TONES = ["line", "line-strong", "load-high", "danger"] as const;

/** Token le plus proche du pixel le plus « encré » au milieu de la liaison entre deux équipements. */
async function linkTone(page: Page, from: string, to: string) {
	const frame = page.locator("div.relative:has(> canvas.pointer-events-none)");
	const overlay = frame.locator("canvas.pointer-events-none");
	await overlay.evaluate((c: HTMLCanvasElement) => {
		c.style.visibility = "hidden";
	});
	// Échelle de l'appareil : un trait fin couvre alors des pixels entiers, sans mélange avec le fond.
	const shot = await frame.screenshot({ scale: "device", animations: "disabled" });
	await overlay.evaluate((c: HTMLCanvasElement) => {
		c.style.visibility = "";
	});
	const center = async (name: string) => {
		const box = await page.getByRole("button", { name: new RegExp(`^${name},`) }).boundingBox();
		const origin = await frame.boundingBox();
		if (!box || !origin) throw new Error(`introuvable : ${name}`);
		return { x: box.x + box.width / 2 - origin.x, y: box.y + box.height / 2 - origin.y };
	};
	const [a, b] = [await center(from), await center(to)];
	const dpr = await page.evaluate(() => devicePixelRatio);
	return page.evaluate(
		async ({ png, mid, tones }) => {
			const img = new Image();
			img.src = `data:image/png;base64,${png}`;
			await img.decode();
			const canvas = document.createElement("canvas");
			canvas.width = img.width;
			canvas.height = img.height;
			const ctx = canvas.getContext("2d", { willReadFrequently: true });
			if (!ctx) throw new Error("canvas 2D indisponible");
			// Couleur sRGB d'un token, quelle que soit sa notation (oklch…).
			const css = getComputedStyle(document.querySelector("main") ?? document.body);
			const rgb = (token: string) => {
				ctx.clearRect(0, 0, 1, 1);
				ctx.fillStyle = css.getPropertyValue(`--color-${token}`).trim();
				ctx.fillRect(0, 0, 1, 1);
				return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)];
			};
			const palette = tones.map((t) => [t, rgb(t)] as const);
			const bg = rgb("raised");
			ctx.drawImage(img, 0, 0);
			const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
			let ink = bg;
			for (let dy = -3; dy <= 3; dy++)
				for (let dx = -3; dx <= 3; dx++) {
					const px = [
						...ctx
							.getImageData(Math.round(mid.x) + dx, Math.round(mid.y) + dy, 1, 1)
							.data.slice(0, 3),
					];
					if (dist(px, bg) > dist(ink, bg)) ink = px;
				}
			if (dist(ink, bg) < 8) return "vide";
			return palette.reduce((best, cur) =>
				dist(ink, cur[1]) < dist(ink, best[1]) ? cur : best,
			)[0];
		},
		{
			png: shot.toString("base64"),
			mid: { x: ((a.x + b.x) / 2) * dpr, y: ((a.y + b.y) / 2) * dpr },
			tones: TONES,
		},
	);
}

/** Ouvre la démo et attend la fin de la disposition par forces (figée après 2 s). */
async function openDemo(page: Page) {
	await page.goto("/projets/orion");
	await page.locator("[aria-hidden=true] canvas").first().waitFor();
	await page.getByRole("button", { name: /^Boîtier Asus,/ }).scrollIntoViewIfNeeded();
	await page.waitForTimeout(2500);
}

async function tabTo(page: Page, text: string) {
	for (let i = 0; i < 80; i++) {
		if ((await page.evaluate(() => document.activeElement?.textContent)) === text) return;
		await page.keyboard.press("Tab");
	}
	throw new Error(`focus jamais atteint : ${text}`);
}

for (const viewport of [
	{ name: "bureau", viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
	{
		name: "mobile",
		viewport: { width: 375, height: 740 },
		deviceScaleFactor: 3,
		isMobile: true,
		hasTouch: true,
	},
])
	for (const colorScheme of ["light", "dark"] as const)
		test(`panne et restauration de l'AP au clavier (${viewport.name}, ${colorScheme})`, async ({
			browser,
		}) => {
			const { name: _, ...device } = viewport;
			const context = await browser.newContext({ ...device, colorScheme });
			const page = await context.newPage();
			const errors: string[] = [];
			page.on("pageerror", (e) => errors.push(String(e)));
			await openDemo(page);
			expect(
				await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
				),
			).toBe(0);

			const before = await linkTone(page, "Box", "Boîtier Asus");
			expect(["line-strong", "load-high", "danger"]).toContain(before);

			await page.getByRole("button", { name: /^Boîtier Asus,/ }).focus();
			await page.keyboard.press("Enter");
			await tabTo(page, "Simuler une panne : Boîtier Asus");
			await page.keyboard.press("Enter");
			await expect(
				page.getByText(/PC et PC 2, n'ont plus de connexion\. La télé reste connectée/),
			).toBeVisible();
			await expect(page.getByRole("button", { name: "TV, en ligne" })).toBeVisible();
			await expect(page.getByText(/^Connexions coupées : Box – Boîtier Asus/)).toBeVisible();
			await expect.poll(() => linkTone(page, "Box", "Boîtier Asus")).toBe("line");
			// La TV reste servie : sa liaison n'est pas indisponible.
			expect(await linkTone(page, "Box", "TV")).not.toBe("line");

			await expect(page.locator(":focus")).toHaveText("Rétablir : Boîtier Asus");
			await page.keyboard.press("Enter");
			await expect(page.getByText(/^Connexion rétablie/)).toBeVisible();
			await expect.poll(() => linkTone(page, "Box", "Boîtier Asus")).toBe(before);
			expect(errors).toEqual([]);
			await context.close();
		});

// Compte les appels à requestAnimationFrame, page comprise (Sigma et particules).
const countFrames = () => {
	const w = window as unknown as { __raf: number };
	w.__raf = 0;
	const raf = window.requestAnimationFrame.bind(window);
	window.requestAnimationFrame = (cb) => {
		w.__raf++;
		return raf(cb);
	};
};
const framesDuring = async (page: Page, ms: number) => {
	await page.evaluate(() => {
		(window as unknown as { __raf: number }).__raf = 0;
	});
	await page.waitForTimeout(ms);
	return page.evaluate(() => (window as unknown as { __raf: number }).__raf);
};

const press = async (page: Page, name: string) => {
	await page.getByRole("button", { name }).focus();
	await page.keyboard.press("Enter");
};

test("boucle d'animation : en lecture seulement, aucune boucle résiduelle après remontage", async ({
	page,
}) => {
	await page.addInitScript(countFrames);
	await openDemo(page);
	expect(await framesDuring(page, 1000)).toBeLessThan(5);
	// Clavier et non souris : le curseur custom lance sa propre boucle au premier mouvement.
	await press(page, "Lancer la journée");
	const playing = await framesDuring(page, 1000);
	expect(playing).toBeGreaterThan(20);

	// Démontage en lecture par navigation côté client (popstate), puis remontage.
	await page.evaluate(() => {
		history.pushState(history.state, "", "/");
		dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
	});
	await expect(page.getByRole("button", { name: "Lancer la journée" })).toHaveCount(0);
	// Le DOM part avant le nettoyage de l'effet : quelques images peuvent encore passer, une boucle résiduelle jamais.
	await expect.poll(() => framesDuring(page, 1000)).toBeLessThan(5);
	await page.goBack();
	await page.getByRole("button", { name: /^Boîtier Asus,/ }).waitFor();
	await page.waitForTimeout(2500);
	expect(await framesDuring(page, 1000)).toBeLessThan(5);
	await press(page, "Lancer la journée");
	// Une seule boucle : pas de doublement du rythme après remontage.
	expect(await framesDuring(page, 1000)).toBeLessThan(playing * 1.5);
});

test("mouvement réduit : lecture sans boucle d'animation", async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: "reduce" });
	const page = await context.newPage();
	await page.addInitScript(countFrames);
	await openDemo(page);
	await press(page, "Lancer la journée");
	await page.waitForTimeout(500);
	// Sigma repeint au plus une fois par seconde simulée affichée ; aucune boucle par image.
	expect(await framesDuring(page, 1000)).toBeLessThan(5);
	await expect(page.getByRole("button", { name: "Mettre en pause" })).toBeVisible();
	await context.close();
});
