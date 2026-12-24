import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";
import { ExternalLink, textLink } from "#/components/links";
import { Button } from "#/components/ui/button";
import { email, experiences, lead, type Project, projects, socials, stack } from "#/content/home";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/")({ component: Home });

const container = "mx-auto w-full max-w-content px-4 md:px-6 lg:px-12";
const grid = "grid grid-cols-4 gap-4 lg:grid-cols-12 lg:gap-6";
const section = "py-24 lg:py-40";
const row = "grid gap-2 border-t border-line py-6 lg:grid-cols-12 lg:gap-6";

function Home() {
	return (
		<main id="contenu">
			<Hero />
			<Projects />
			<Stack />
			<Journey />
			<Contact />
		</main>
	);
}

function Name() {
	let i = 0;
	const letters = (word: string) =>
		[...word].map((ch) => (
			<span key={i} className="name-letter inline-block" style={{ "--i": i++ } as CSSProperties}>
				{ch}
			</span>
		));
	return (
		<h1 id="hero-titre" aria-label="Kentin Even" className="text-display">
			<span aria-hidden="true" className="name-line">
				{letters("Kentin")}
			</span>
			<span aria-hidden="true" className="name-line">
				{letters("Even")}
				<span
					id="name-dot"
					className="ember-dot name-dot"
					onAnimationEnd={() => {
						// Ne pas rejouer la révélation dans la même session (DESIGN.md §8.9).
						document.documentElement.dataset.namePlayed = "";
						try {
							sessionStorage.setItem("name-played", "1");
						} catch {}
					}}
				/>
			</span>
		</h1>
	);
}

function Hero() {
	return (
		<section
			aria-labelledby="hero-titre"
			className={cn(container, "flex min-h-svh flex-col justify-end pt-(--size-nav) pb-16")}
		>
			<Name />
			<div className={cn(grid, "mt-12")}>
				<p className="col-span-4 text-lead text-pretty lg:col-span-5">{lead}</p>
				<div className="col-span-4 flex flex-wrap items-center gap-3 lg:col-span-6 lg:col-start-7">
					<Button asChild>
						<a href="#projets">Voir les projets</a>
					</Button>
					<Button asChild variant="secondary">
						<a href="#contact">Me contacter</a>
					</Button>
				</div>
			</div>
		</section>
	);
}

function SectionHeader({ id, title, note }: { id: string; title: string; note?: string }) {
	return (
		<div className="mb-12 flex flex-wrap items-baseline justify-between gap-6 border-b border-fg pb-6">
			<h2 id={id} className="text-h2 text-balance">
				{title}
			</h2>
			{note && <p className="font-mono text-meta text-fg-secondary">{note}</p>}
		</div>
	);
}

function Projects() {
	const published = projects.filter((project) => project.href).length;
	return (
		<section id="projets" aria-labelledby="projets-titre" className={cn(container, section)}>
			<SectionHeader
				id="projets-titre"
				title="Projets"
				note={`${published} ${published === 1 ? "étude" : "études"} de cas`}
			/>
			{projects.map((p) => (
				<ProjectCard key={`${p.title}-${p.year}`} project={p} />
			))}
		</section>
	);
}

function ProjectCard({ project: p }: { project: Project }) {
	const off = !p.href;
	return (
		<article
			data-cursor={off ? undefined : "Ouvrir"}
			className="group relative grid gap-6 border-t border-line py-12 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus lg:grid-cols-12 lg:items-center"
		>
			<div className="flex flex-col items-start gap-4 lg:col-span-5">
				<p className="flex flex-wrap gap-4 font-mono text-meta text-fg-secondary">
					<span>{p.role}</span>
					<span>{p.year}</span>
					{off && <span>Étude de cas à venir</span>}
				</p>
				<h3 className={cn("text-h3 text-balance", off && "text-fg-secondary")}>
					{off ? (
						p.title
					) : (
						<a
							href={p.href}
							className="outline-none decoration-accent-text decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
						>
							{p.title}
						</a>
					)}
				</h3>
				<p className="text-body text-pretty text-fg-secondary">{p.result}</p>
				<ul className="flex flex-wrap gap-2">
					{p.tags.slice(0, 3).map((t) => (
						<li
							key={t}
							className={cn(
								"inline-flex h-(--size-tag) items-center whitespace-nowrap rounded-full border px-3 font-mono text-meta-sm text-fg-secondary",
								off ? "border-line" : "border-line-strong",
							)}
						>
							{t}
						</li>
					))}
				</ul>
			</div>
			<div className="order-first aspect-16/10 overflow-hidden rounded-md border border-line bg-raised lg:order-0 lg:col-span-6 lg:col-start-7">
				<Schema nodes={p.schema} off={off} />
			</div>
		</article>
	);
}

// Schéma reconstitué (DESIGN.md §7.2), même vocabulaire que design/styleguide.html :
// liaisons fines, nœuds ronds, un seul chemin actif qui relie les trois étapes.
const steps = [
	{ x: 120, y: 200, labelY: 232 },
	{ x: 320, y: 290, labelY: 322 },
	{ x: 540, y: 150, labelY: 130 },
];

function Schema({ nodes, off }: { nodes: Project["schema"]; off: boolean }) {
	return (
		<div
			role="img"
			aria-label={`Schéma reconstitué : ${nodes.join(", puis ")}`}
			className="relative size-full transition-transform duration-(--duration-slow) ease-out group-active:scale-100 motion-safe:group-hover:scale-(--scale-media-hover)"
		>
			<svg viewBox="0 0 640 400" aria-hidden="true" className="size-full">
				<path
					d="M120 200 260 110 420 90 540 150M260 110 320 290 540 300M420 90 320 290"
					fill="none"
					strokeWidth="1.5"
					className="stroke-line-strong"
				/>
				<path
					d="M120 200 320 290 540 150"
					fill="none"
					strokeWidth="2"
					className={off ? "stroke-line-strong" : "stroke-accent"}
				/>
				<g strokeWidth="1.5" className="fill-canvas stroke-fg">
					<circle cx="260" cy="110" r="9" />
					<circle cx="420" cy="90" r="9" />
					<circle cx="540" cy="300" r="9" />
				</g>
				{steps.map(({ x, y }, i) => (
					<circle
						key={nodes[i]}
						cx={x}
						cy={y}
						r="9"
						className={off ? "fill-line-strong" : "fill-accent"}
					/>
				))}
			</svg>
			{/* Libellés en HTML : dans le SVG, le viewBox mettrait text-meta-sm à l'échelle. */}
			{steps.map(({ x, labelY }, i) => (
				<span
					key={nodes[i]}
					aria-hidden="true"
					className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap font-mono text-meta-sm text-fg-secondary"
					style={{ left: `${(x / 640) * 100}%`, top: `${(labelY / 400) * 100}%` }}
				>
					{nodes[i]}
				</span>
			))}
		</div>
	);
}

function Stack() {
	return (
		<section id="stack" aria-labelledby="stack-titre" className={cn(container, section)}>
			<SectionHeader id="stack-titre" title="Stack" />
			<dl>
				{stack.map(({ domain, items }) => (
					<div key={domain} className={row}>
						<dt className="font-mono text-meta text-fg-secondary lg:col-span-3">{domain}</dt>
						<dd className="text-lead lg:col-span-9">{items}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

function Journey() {
	return (
		<section id="parcours" aria-labelledby="parcours-titre" className={cn(container, section)}>
			<SectionHeader id="parcours-titre" title="Parcours" />
			<ol>
				{experiences.map((e) => (
					<li key={`${e.start}-${e.title}`} className={row}>
						<p className="flex gap-2 font-mono text-meta text-fg-secondary tabular-nums lg:col-span-3">
							<time dateTime={e.start}>{e.start}</time>
							<span aria-hidden="true">–</span>
							<span className="sr-only">à</span>
							<time dateTime={e.end}>{e.end}</time>
						</p>
						<div className="lg:col-span-4">
							<h3 className="text-h4 text-balance">{e.title}</h3>
							<p className="text-body text-fg-secondary">{e.org}</p>
						</div>
						<p className="text-body text-pretty text-fg-secondary lg:col-span-5">{e.impact}</p>
					</li>
				))}
			</ol>
		</section>
	);
}

function Contact() {
	const [status, setStatus] = useState<"idle" | "done" | "fail">("idle");
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const copy = async () => {
		clearTimeout(timer.current);
		try {
			await navigator.clipboard.writeText(email);
			setStatus("done");
			timer.current = setTimeout(() => setStatus("idle"), 2000);
		} catch {
			setStatus("fail");
		}
	};

	return (
		<section id="contact" aria-labelledby="contact-titre" className={cn(container, section)}>
			<h2 id="contact-titre" className="max-w-reading text-h1 text-balance">
				Un projet, un poste&nbsp;? Écrivez-moi.
			</h2>
			<p className="mt-6">
				<a href={`mailto:${email}`} className={cn(textLink, "text-h3 break-all")}>
					{email}
				</a>
			</p>
			<div className="mt-8 flex flex-wrap items-center gap-6">
				<Button type="button" onClick={copy}>
					{status === "done" ? "E-mail copié" : "Copier l'e-mail"}
				</Button>
				{socials.map((s) => (
					<ExternalLink key={s.href} {...s} />
				))}
			</div>
			<p
				aria-live="polite"
				className={cn(
					"mt-4 text-small",
					status === "fail" ? "flex items-center gap-2 text-danger" : "sr-only",
				)}
			>
				{status === "done" && "E-mail copié"}
				{status === "fail" && (
					<>
						<CircleAlert strokeWidth={1.5} aria-hidden="true" className="size-(--size-icon-sm)" />
						Copie impossible&nbsp;: sélectionnez l'adresse
					</>
				)}
			</p>
		</section>
	);
}
