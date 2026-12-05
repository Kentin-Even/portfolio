import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "#/lib/utils";

const buttonVariants = cva(
	"inline-flex shrink-0 items-center justify-center gap-2 text-body font-semibold whitespace-nowrap transition-colors duration-(--duration-fast) ease-out disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-icon-md)",
	{
		variants: {
			variant: {
				// Primaire : un seul par viewport (DESIGN.md §8.1).
				default:
					"rounded-full bg-accent text-on-accent not-disabled:hover:bg-accent-hover not-disabled:active:bg-accent-hover motion-safe:not-disabled:active:scale-(--scale-press) disabled:border disabled:border-line disabled:bg-raised disabled:text-fg-disabled",
				secondary:
					"rounded-full border border-line-strong text-fg not-disabled:hover:border-inverse not-disabled:hover:bg-inverse not-disabled:hover:text-fg-inverse not-disabled:active:bg-inverse not-disabled:active:text-fg-inverse motion-safe:not-disabled:active:scale-(--scale-press) disabled:border-line disabled:bg-raised disabled:text-fg-disabled",
			},
			size: {
				default: "h-(--size-control-md) px-6",
				sm: "h-(--size-control-sm) px-4 text-small",
				icon: "size-(--size-control-sm)",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

function Button({
	className,
	variant = "default",
	size = "default",
	asChild = false,
	...props
}: React.ComponentProps<"button"> &
	VariantProps<typeof buttonVariants> & {
		asChild?: boolean;
	}) {
	const Comp = asChild ? Slot.Root : "button";

	return (
		<Comp
			data-slot="button"
			data-variant={variant}
			data-size={size}
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
