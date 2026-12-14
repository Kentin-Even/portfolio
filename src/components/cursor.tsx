import { useRef } from "react";
import { useMountEffect } from "#/hooks/use-mount-effect";

type State = "rest" | "hover" | "label" | "hidden";

// Curseur custom (DESIGN.md §8.8), même structure que design/styleguide.html :
// un disque de 80px redimensionné par `scale`, et un libellé séparé qui ne se déforme pas.
export function Cursor() {
	const root = useRef<HTMLDivElement>(null);
	const disc = useRef<HTMLSpanElement>(null);
	const label = useRef<HTMLSpanElement>(null);

	useMountEffect(() => {
		if (
			!matchMedia("(hover: hover) and (pointer: fine)").matches ||
			matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return;
		const el = root.current;
		const d = disc.current;
		const l = label.current;
		if (!el || !d || !l) return;

		const html = document.documentElement;
		const css = getComputedStyle(html);
		const num = (name: string) => Number.parseFloat(css.getPropertyValue(name));
		const lerp = num("--cursor-lerp");
		const full = num("--size-cursor-label");
		const scales: Record<State, number> = {
			rest: num("--size-cursor-rest") / full,
			hover: num("--size-cursor-hover") / full,
			label: 1,
			hidden: 0,
		};

		let x = 0;
		let y = 0;
		let tx = 0;
		let ty = 0;
		let raf = 0;
		let started = false;

		const setState = (state: State) => {
			el.dataset.state = state;
			d.style.transform = `scale(${scales[state]})`;
		};

		const frame = () => {
			x += (tx - x) * lerp;
			y += (ty - y) * lerp;
			el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
			raf = requestAnimationFrame(frame);
		};

		const onMove = (e: PointerEvent) => {
			if (e.pointerType !== "mouse") return;
			tx = e.clientX;
			ty = e.clientY;
			if (!started) {
				started = true;
				// Classe et non `data-cursor` : cet attribut est réservé aux libellés (closest ci-dessous).
				html.classList.add("has-cursor");
				// Geste signature : le curseur part du point du nom s'il est visible.
				const dot = document.getElementById("name-dot")?.getBoundingClientRect();
				const visible = dot && dot.bottom > 0 && dot.top < innerHeight;
				x = visible ? dot.left + dot.width / 2 : tx;
				y = visible ? dot.top + dot.height / 2 : ty;
				raf = requestAnimationFrame(frame);
			}

			const t = e.target instanceof Element ? e.target : null;
			const text = t?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
			if (t?.closest('[data-variant="default"]:not(:disabled)')) setState("hidden");
			else if (text) {
				l.textContent = text;
				setState("label");
			} else if (t?.closest("a[href], button:not(:disabled)")) setState("hover");
			else setState("rest");
		};
		const onLeave = () => setState("hidden");
		const onDown = () => {
			el.dataset.pressed = "";
		};
		const onUp = () => {
			delete el.dataset.pressed;
		};

		document.addEventListener("pointermove", onMove);
		html.addEventListener("mouseleave", onLeave);
		document.addEventListener("pointerdown", onDown);
		document.addEventListener("pointerup", onUp);
		return () => {
			cancelAnimationFrame(raf);
			html.classList.remove("has-cursor");
			document.removeEventListener("pointermove", onMove);
			html.removeEventListener("mouseleave", onLeave);
			document.removeEventListener("pointerdown", onDown);
			document.removeEventListener("pointerup", onUp);
		};
	});

	return (
		<div
			ref={root}
			aria-hidden="true"
			data-state="hidden"
			className="group pointer-events-none fixed top-0 left-0 z-(--z-cursor) flex size-(--size-cursor-label) items-center justify-center"
		>
			<span
				ref={disc}
				style={{ transform: "scale(0)" }}
				className="cursor-disc absolute inset-0 rounded-full bg-accent group-data-pressed:bg-accent-hover group-data-[state=hover]:bg-accent-hover"
			/>
			<span
				ref={label}
				className="relative font-mono text-meta-sm text-on-accent opacity-0 transition-opacity duration-(--duration-fast) ease-out group-data-[state=label]:opacity-100"
			/>
		</div>
	);
}
