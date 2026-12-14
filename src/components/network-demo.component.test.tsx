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
	for (const [parent, child] of links) {
		expect(display.getNodeAttribute(child, "y")).toBeLessThan(
			display.getNodeAttribute(parent, "y"),
		);
	}
	const x = (id: string) => display.getNodeAttribute(id, "x");
	expect(x("pc 1")).toBeLessThan(x("ap"));
	expect(x("camera")).toBe(x("box"));
	expect(x("printer")).toBeGreaterThan(x("macbook air"));
	const user = userEvent.setup();
	const button = (name: RegExp) => screen.getByRole("button", { name });
	const ap = button(/^AP Asus/);
	const pc = button(/^Ordinateur fixe/);
	const initial = x("pc 1");
	const edgeSize = () => display.getEdgeAttribute("ap", "pc 1", "size");
	await user.click(pc);
	expect(edgeSize()).toBe(2);
	await user.click(ap);
	await user.click(button(/Simuler une panne/));
	await user.click(pc);
	expect(screen.getByText("Aucun chemin")).toBeInTheDocument();
	expect(edgeSize()).toBeLessThan(2);
	expect(button(/Télévision, en ligne/)).toBeInTheDocument();
	await user.click(button(/Rétablir le réseau/));
	expect(edgeSize()).toBe(2);
	expect(x("pc 1")).toBe(initial);
});
