import { Menu, Monitor, Moon, Sun, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { useMountEffect } from "#/hooks/use-mount-effect";

const links = [
	{ id: "projets", label: "Projets" },
	{ id: "stack", label: "Stack" },
	{ id: "parcours", label: "Parcours" },
	{ id: "contact", label: "Contact" },
];

type Theme = "system" | "light" | "dark";
const themes: Record<Theme, { next: Theme; label: string; Icon: typeof Sun }> = {
	system: { next: "light", label: "Thème : système", Icon: Monitor },
	light: { next: "dark", label: "Thème : clair", Icon: Sun },
	dark: { next: "system", label: "Thème : sombre", Icon: Moon },
};

function ThemeButton() {
	const [theme, setTheme] = useState<Theme>("system");
	// Le script inline de __root.tsx a déjà posé data-theme avant le rendu ; on s'y aligne.
	useMountEffect(() => {
		const t = document.documentElement.dataset.theme;
		if (t === "light" || t === "dark") setTheme(t);
	});

	const { next, label, Icon } = themes[theme];
	return (
		<Button
			type="button"
			variant="secondary"
			size="icon"
			aria-label={`${label} (changer)`}
			onClick={() => {
				setTheme(next);
				try {
					if (next === "system") localStorage.removeItem("theme");
					else localStorage.setItem("theme", next);
				} catch {}
				if (next === "system") delete document.documentElement.dataset.theme;
				else document.documentElement.dataset.theme = next;
			}}
		>
			<Icon strokeWidth={1.5} aria-hidden="true" />
		</Button>
	);
}

const navLink =
	"rounded-sm py-2 text-small text-fg-secondary transition-colors duration-(--duration-fast) ease-out hover:text-fg active:text-accent-text aria-[current=true]:text-fg aria-[current=true]:underline aria-[current=true]:decoration-accent-text aria-[current=true]:decoration-2 aria-[current=true]:underline-offset-8";

export function SiteHeader() {
	const [scrolled, setScrolled] = useState(false);
	const [current, setCurrent] = useState<string | null>(null);
	const [open, setOpen] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);

	useMountEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 8);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });

		// aria-current suit la section qui traverse le milieu de l'écran.
		const observer = new IntersectionObserver(
			(entries) => {
				for (const e of entries) {
					if (e.isIntersecting) setCurrent(e.target.id);
					else setCurrent((c) => (c === e.target.id ? null : c));
				}
			},
			{ rootMargin: "-50% 0px -50% 0px" },
		);
		for (const { id } of links) {
			const el = document.getElementById(id);
			if (el) observer.observe(el);
		}
		return () => {
			window.removeEventListener("scroll", onScroll);
			observer.disconnect();
		};
	});

	// <dialog> modal : focus piégé et fermeture par Échap fournis par le navigateur.
	// Toute fermeture (bouton, lien, Échap) passe par onClose, qui remet `open` à false.
	const openMenu = () => {
		setOpen(true);
		dialog.current?.showModal();
	};
	const closeMenu = () => dialog.current?.close();

	return (
		<header
			className={`fixed inset-x-0 top-0 z-(--z-nav) h-(--size-nav) border-b bg-canvas transition-colors duration-(--duration-fast) ease-out ${scrolled ? "border-line" : "border-transparent"}`}
		>
			<div className="mx-auto flex h-full w-full max-w-content items-center justify-between gap-6 px-4 md:px-6 lg:px-12">
				<a href="/#" className="rounded-sm text-h4 font-extrabold">
					Kentin Even
					<span aria-hidden="true" className="text-accent-text">
						.
					</span>
				</a>
				<nav aria-label="Principale" className="flex items-center gap-6">
					<ul className="hidden items-center gap-8 md:flex">
						{links.map(({ id, label }) => (
							<li key={id}>
								<a
									href={`/#${id}`}
									className={navLink}
									aria-current={current === id ? "true" : undefined}
								>
									{label}
								</a>
							</li>
						))}
					</ul>
					<div className="flex items-center gap-3">
						<ThemeButton />
						<Button
							type="button"
							variant="secondary"
							size="icon"
							className="md:hidden"
							aria-label="Ouvrir le menu"
							aria-expanded={open}
							aria-controls="menu-mobile"
							onClick={openMenu}
						>
							<Menu strokeWidth={1.5} aria-hidden="true" />
						</Button>
					</div>
				</nav>
			</div>

			<dialog
				ref={dialog}
				id="menu-mobile"
				aria-label="Menu"
				onClose={() => setOpen(false)}
				className="fixed inset-0 z-(--z-menu) m-0 size-full max-h-none max-w-none border-0 bg-canvas p-0 text-fg"
			>
				<div className="flex h-(--size-nav) items-center justify-end px-4 md:px-6">
					<Button
						type="button"
						variant="secondary"
						size="icon"
						aria-label="Fermer le menu"
						onClick={closeMenu}
					>
						<X strokeWidth={1.5} aria-hidden="true" />
					</Button>
				</div>
				<ul className="flex flex-col gap-4 px-4 pt-12 md:px-6">
					{links.map(({ id, label }) => (
						<li key={id}>
							<a href={`/#${id}`} className="rounded-sm text-h2" onClick={closeMenu}>
								{label}
							</a>
						</li>
					))}
				</ul>
			</dialog>
		</header>
	);
}
