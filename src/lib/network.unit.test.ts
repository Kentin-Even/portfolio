import { expect, test } from "vitest";
import { type Link, pathToRoot, trace } from "./network.ts";

// internet — box — switch — pc ; nas relié à la box ET au switch (chemin redondant).
const links: Link[] = [
	["internet", "box"],
	["box", "switch"],
	["switch", "pc"],
	["box", "nas"],
	["switch", "nas"],
];

test("sans panne, tout le réseau est joignable", () => {
	const parent = trace(links, new Set(), "internet");
	expect([...parent.keys()].sort()).toEqual(["box", "internet", "nas", "pc", "switch"]);
	expect(pathToRoot(parent, "pc")).toEqual(["pc", "switch", "box", "internet"]);
});

test("la panne du switch isole le PC mais pas le NAS, relié à la box", () => {
	const parent = trace(links, new Set(["switch"]), "internet");
	expect(parent.has("pc")).toBe(false);
	expect(parent.has("nas")).toBe(true);
	expect(pathToRoot(parent, "pc")).toEqual([]);
});

test("la panne de la box coupe tout, la racine comprise si elle tombe", () => {
	expect([...trace(links, new Set(["box"]), "internet").keys()]).toEqual(["internet"]);
	expect(trace(links, new Set(["internet"]), "internet").size).toBe(0);
});
