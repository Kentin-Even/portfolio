import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Les tailles de texte Braise (`text-body`…) sinon prises pour des couleurs et fusionnées avec `text-fg`.
const twMerge = extendTailwindMerge({
	extend: {
		theme: {
			text: ["display", "h1", "h2", "h3", "h4", "lead", "body", "small", "meta", "meta-sm"],
			"font-weight": ["thin", "regular", "extrabold"],
		},
	},
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
