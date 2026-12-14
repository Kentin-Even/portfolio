import "@testing-library/jest-dom/vitest";

// jsdom n'a pas ResizeObserver ; les tests n'observent pas de redimensionnement.
globalThis.ResizeObserver ??= class {
	observe() {}
	unobserve() {}
	disconnect() {}
};
