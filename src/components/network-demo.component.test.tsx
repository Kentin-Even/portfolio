import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type Graph from "graphology";
import { afterEach, expect, test, vi } from "vitest";
import { links, routeNodes } from "#/content/orion";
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
});

test.each([false, true])("éventail Sigma et panne de l’AP (compact : %s)", async (compact) => {
	vi.stubGlobal("matchMedia", () => ({
		matches: compact,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
	}));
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
	const edgeSize = () => display.getEdgeAttribute("ap", "pc 1", "size");
	await user.click(button(/^iPhone, en ligne$/));
	expect(display.getEdgeAttributes("box", "iphone 1")).toMatchObject({
		gapColor: "transparent",
		size: 2,
	});
	await user.click(pc);
	expect(display.getEdgeAttribute("ap", "pc 1", "gapColor")).toBe(
		display.getEdgeAttribute("ap", "pc 1", "color"),
	);
	expect(edgeSize()).toBe(2);
	await user.click(ap);
	await user.click(button(/Simuler une panne/));
	await user.click(pc);
	expect(screen.getByText("Aucun chemin")).toBeInTheDocument();
	expect(edgeSize()).toBeLessThan(2);
	expect(button(/^TV, en ligne$/)).toBeInTheDocument();
	await user.click(button(/Rétablir le réseau/));
	expect(edgeSize()).toBe(2);
	expect(x("pc 1")).toBe(initial);
});
