import { cleanup, render, screen, waitFor } from "@testing-library/react";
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
