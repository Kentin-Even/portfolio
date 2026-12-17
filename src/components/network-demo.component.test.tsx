import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type Graph from "graphology";
import { afterEach, expect, test, vi } from "vitest";
import { links, routeNodes } from "#/content/orion";
import { linkTone, orionFrame, orionLinkStates, SNAPSHOT_SECOND } from "#/lib/traffic/link-state";
import { NetworkDemo } from "./network-demo";

let display: Graph;
let simulation: Graph;
vi.mock("sigma", () => ({
	DEFAULT_STYLES: { nodes: {} },
	default: class {
		constructor(graph: Graph) {
			display = graph;
		}
		on() {}
		kill() {}
	},
}));
vi.mock("sigma/rendering", () => ({ layerDashed: vi.fn() }));
vi.mock("graphology-layout-forceatlas2/worker", () => ({
	default: class {
		constructor(graph: Graph) {
			simulation = graph;
		}
		start() {
			simulation.updateEachNodeAttributes((_, attrs) => ({ ...attrs, x: 12, y: 34 }));
		}
		stop() {}
		kill() {}
	},
}));
afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	delete document.documentElement.dataset.theme;
});

// jsdom ne résout pas les tokens : chaque `--color-x` vaut « thème + x » pour vérifier les états et la relecture au thème.
let theme = "light:";
const css = window.getComputedStyle;
const stubTokens = () =>
	vi.stubGlobal("getComputedStyle", (el: Element) => {
		const style = css(el);
		return new Proxy(style, {
			get(target, key) {
				if (key === "getPropertyValue")
					return (name: string) =>
						name.startsWith("--color-")
							? theme + name.slice("--color-".length)
							: name === "--border-thick"
								? "2px"
								: target.getPropertyValue(name);
				const value = Reflect.get(target, key);
				return typeof value === "function" ? value.bind(target) : value;
			},
		});
	});

/** Couleur attendue de chaque lien, tirets Wi-Fi seuls, épaisseur unique. */
function expectLinks(prefix: string, down: string[]) {
	const states = orionLinkStates(orionFrame(SNAPSHOT_SECOND, new Set(down)), new Set(down));
	display.forEachEdge((_, attrs) => {
		const color = prefix + linkTone[states.get(attrs.linkId) ?? "down"];
		expect(attrs.color).toBe(color);
		expect(attrs.gapColor).toBe(attrs.medium === "wifi" ? "transparent" : color);
		expect(attrs.size).toBe(1.5);
	});
}

test.each([false, true])("éventail Sigma et panne de l’AP (compact : %s)", async (compact) => {
	vi.stubGlobal("matchMedia", () => ({
		matches: compact,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}));
	theme = "light:";
	stubTokens();
	const previous = display;
	render(<NetworkDemo />);
	await waitFor(() => {
		expect(display).not.toBe(previous);
		expect(display.getNodeAttribute("box", "x")).toBe(12);
	});
	for (const { id } of routeNodes) {
		expect(display.getNodeAttributes(id)).toMatchObject({ x: 12, y: 34 });
	}
	const x = (id: string) => display.getNodeAttribute(id, "x");
	const y = (id: string) => display.getNodeAttribute(id, "y");
	for (const [parent, child] of links) {
		if (child === "ap") {
			expect(y(child)).toBe(y(parent));
		} else {
			expect(y(child)).toBeLessThan(y(parent));
		}
	}
	expect(x("pc 1")).toBeLessThan(x("ap"));
	expect(x("camera")).toBe(x("box"));
	expect(x("printer")).toBeGreaterThan(x("macbook air"));
	const user = userEvent.setup();
	const button = (name: RegExp) => screen.getByRole("button", { name });
	const ap = button(/^AP Asus/);
	const pc = button(/^PC, en ligne$/);
	const initial = x("pc 1");
	await user.click(button(/^iPhone, en ligne$/));
	expectLinks("light:", []);
	// Chemin signalé par le contour des nœuds, liens inchangés.
	const ring = (id: string) => display.getNodeAttribute(id, "backdropVisibility");
	for (const id of ["iphone 1", "box", "olt", "collecte", "internet"])
		expect(ring(id)).toBe("visible");
	expect(ring("ap")).toBe("hidden");
	expect(button(/^iPhone/).firstElementChild).toHaveClass("outline-focus");
	expect(pc.firstElementChild).not.toHaveClass("outline-focus");
	expect(screen.getByText(/^Liens saturés : Box – TV$/)).toBeInTheDocument();
	// Changement de thème : mêmes états, tokens relus.
	theme = "dark:";
	document.documentElement.dataset.theme = "dark";
	await waitFor(() => expectLinks("dark:", []));
	await user.click(ap);
	await user.click(button(/Simuler une panne/));
	await user.click(pc);
	expect(screen.getByText("Aucun chemin")).toBeInTheDocument();
	expectLinks("dark:", ["ap"]);
	expect(display.getEdgeAttribute("box", "ap", "color")).toBe("dark:line");
	expect(screen.getByText(/^Liens indisponibles : Box – AP Asus/)).toBeInTheDocument();
	expect(button(/^TV, en ligne$/)).toBeInTheDocument();
	await user.click(button(/Rétablir le réseau/));
	expectLinks("dark:", []);
	expect(screen.getByText("Liens indisponibles : aucun")).toBeInTheDocument();
	expect(x("pc 1")).toBe(initial);
});

test("timeline : sauts et curseur sans lecture, puis lecture ×60 et pause", async () => {
	vi.stubGlobal("matchMedia", () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}));
	theme = "light:";
	stubTokens();
	// Boucle des particules : jamais au montage, seulement en lecture.
	const raf = vi.fn(() => 7);
	const caf = vi.fn();
	vi.stubGlobal("requestAnimationFrame", raf);
	vi.stubGlobal("cancelAnimationFrame", caf);
	const previous = display;
	const { container, unmount } = render(<NetworkDemo />);
	await waitFor(() => expect(display).not.toBe(previous));
	expect(container.querySelector("canvas")).toHaveClass("pointer-events-none");
	expect(raf).not.toHaveBeenCalled();
	const time = () => screen.getByText(/^\d\d:\d\d$/).textContent;
	const slider = screen.getByRole("slider", { name: /Heure simulée/ });
	expect(time()).toBe("20:30");
	expect(screen.getByText("Heure pleine")).toBeInTheDocument();
	fireEvent.click(screen.getByRole("button", { name: "Nuit 03:00" }));
	expect(time()).toBe("03:00");
	expect(screen.getByText("Veille nocturne")).toBeInTheDocument();
	expect(slider).toHaveValue(String(3 * 3600));
	// Le graphe suit l'heure : plus de saturation à 3 h.
	expect(screen.getByText("Liens saturés : aucun")).toBeInTheDocument();
	expect(display.getEdgeAttribute("box", "living room tv", "color")).not.toBe("light:danger");
	fireEvent.change(slider, { target: { value: String(7 * 3600) } });
	expect(time()).toBe("07:00");
	expect(screen.getByRole("button", { name: "Lire" })).toBeInTheDocument();
	expect(screen.getByRole("button", { name: "×60" })).toHaveAttribute("aria-pressed", "true");

	// rAF reste le stub ci-dessus pour observer la boucle.
	vi.useFakeTimers({
		toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"],
	});
	try {
		fireEvent.click(screen.getByRole("button", { name: "Lire" }));
		expect(raf).toHaveBeenCalledTimes(1);
		act(() => vi.advanceTimersByTime(2000));
		expect(time()).toBe("07:02");
		fireEvent.click(screen.getByRole("button", { name: "×360" }));
		act(() => vi.advanceTimersByTime(1000));
		expect(time()).toBe("07:08");
		fireEvent.click(screen.getByRole("button", { name: "Mettre en pause" }));
		expect(caf).toHaveBeenCalledWith(7);
		act(() => vi.advanceTimersByTime(5000));
		expect(time()).toBe("07:08");
		fireEvent.click(screen.getByRole("button", { name: "Lire" }));
		expect(raf).toHaveBeenCalledTimes(2);
		unmount();
		expect(caf).toHaveBeenCalledTimes(2);
	} finally {
		vi.useRealTimers();
	}
});

test("panne et restauration au clavier, en pause : recalcul immédiat sans boucle d'animation", async () => {
	vi.stubGlobal("matchMedia", () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}));
	theme = "light:";
	stubTokens();
	const raf = vi.fn(() => 1);
	vi.stubGlobal("requestAnimationFrame", raf);
	const previous = display;
	render(<NetworkDemo />);
	await waitFor(() => expect(display).not.toBe(previous));
	const user = userEvent.setup();
	const time = () => screen.getByText(/^\d\d:\d\d$/).textContent;
	expect(screen.getByRole("button", { name: "Lire" })).toBeInTheDocument();

	screen.getByRole("button", { name: /^AP Asus/ }).focus();
	await user.keyboard("{Enter}");
	// Le bouton de panne est atteignable à la tabulation depuis l'équipement sélectionné.
	const tabTo = async (name: string) => {
		for (let i = 0; i < 60 && document.activeElement?.textContent !== name; i++) await user.tab();
		expect(document.activeElement).toHaveTextContent(name);
	};
	await tabTo("Simuler une panne : AP Asus");
	await user.keyboard("{Enter}");
	// Recalcul immédiat sans avancer le temps : PC isolés, TV toujours servie, texte en plus de la couleur.
	expect(time()).toBe("20:30");
	expectLinks("light:", ["ap"]);
	expect(screen.getByRole("button", { name: /^PC, hors ligne$/ })).toBeInTheDocument();
	expect(screen.getByRole("button", { name: /^PC 2, hors ligne$/ })).toBeInTheDocument();
	expect(screen.getByRole("button", { name: /^TV, en ligne$/ })).toBeInTheDocument();
	expect(
		screen.getByText("1 en panne, 2 hors ligne en conséquence : PC, PC 2."),
	).toBeInTheDocument();
	expect(display.getEdgeAttribute("box", "living room tv", "color")).not.toBe("light:line");

	expect(document.activeElement).toHaveTextContent("Rétablir AP Asus");
	await user.keyboard("{Enter}");
	expect(time()).toBe("20:30");
	expectLinks("light:", []);
	expect(screen.getByText("Tous les équipements sont en ligne.")).toBeInTheDocument();
	expect(raf).not.toHaveBeenCalled();
});
