import { expect, test } from "vitest";
import { cn } from "./utils.ts";

test("cn fusionne les classes Tailwind en conflit", () => {
	expect(cn("p-2", "p-4")).toBe("p-4");
});

test("cn distingue taille et couleur de texte Braise", () => {
	expect(cn("text-body text-fg", "text-small text-on-accent")).toBe("text-small text-on-accent");
	expect(cn("text-body", "text-fg")).toBe("text-body text-fg");
});
