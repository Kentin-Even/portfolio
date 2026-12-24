import { ArrowUpRight } from "lucide-react";
import { cn } from "#/lib/utils";

// Lien texte (DESIGN.md §8.2).
export const textLink =
	"rounded-sm text-fg underline decoration-accent-text decoration-1 underline-offset-4 transition-colors duration-(--duration-fast) ease-out hover:text-accent-text hover:decoration-2 active:text-accent-text active:decoration-fg active:decoration-2";

export function ExternalLink({ label, href }: { label: string; href: string }) {
	if (href.startsWith("mailto:")) {
		return (
			<a href={href} className={textLink}>
				{label}
			</a>
		);
	}
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className={cn(textLink, "inline-flex items-center gap-1")}
		>
			{label}
			<ArrowUpRight strokeWidth={1.5} aria-hidden="true" className="size-(--size-icon-sm)" />
		</a>
	);
}
