import { createFileRoute } from "@tanstack/react-router";
import { textLink } from "#/components/links";
import { NetworkDemo } from "#/components/network-demo";
import { orion } from "#/content/orion";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/projets/orion")({
	head: () => ({ meta: [{ title: "Orion — Kentin Even" }] }),
	component: Orion,
});

const container = "mx-auto w-full max-w-content px-4 md:px-6 lg:px-12";
const grid = "grid grid-cols-4 gap-4 lg:grid-cols-12 lg:gap-6";

function Orion() {
	const meta = [
		["Rôle", orion.role],
		["Période", orion.period],
		["Contexte", orion.context],
	] as const;

	return (
		<main id="contenu" className={cn(container, "pt-(--size-nav) pb-24 lg:pb-40")}>
			<p className="pt-12">
				<a href="/#projets" className={cn(textLink, "text-small")}>
					Tous les projets
				</a>
			</p>
			<h1 className="mt-6 max-w-reading text-h1 text-balance">{orion.title}</h1>
			<p className="mt-4 max-w-reading text-lead text-pretty">{orion.lead}</p>

			<dl className="mt-12 grid grid-cols-2 gap-6 border-y border-fg py-6 lg:grid-cols-4">
				{meta.map(([term, value]) => (
					<div key={term}>
						<dt className="font-mono text-meta text-fg-secondary">{term}</dt>
						<dd className="text-body">{value}</dd>
					</div>
				))}
				<div>
					<dt className="font-mono text-meta text-fg-secondary">Stack</dt>
					<dd>
						<ul className="mt-1 flex flex-wrap gap-2">
							{orion.stack.map((t) => (
								<li
									key={t}
									className="inline-flex h-(--size-tag) items-center whitespace-nowrap rounded-full border border-line-strong px-3 font-mono text-meta-sm text-fg-secondary"
								>
									{t}
								</li>
							))}
						</ul>
					</dd>
				</div>
			</dl>

			<section aria-labelledby="demo-titre" className="mt-12">
				<h2 id="demo-titre" className="text-h4">
					Démo
				</h2>
				<p className="mt-2 max-w-reading text-body text-fg-secondary">
					Cherchez un équipement, filtrez par catégorie, sélectionnez-en un pour voir son chemin
					jusqu'au DNS de Google, puis simulez une panne pour voir ce qu'elle entraîne.
				</p>
				<div className="mt-6">
					<NetworkDemo />
				</div>
				<p className="mt-4 text-small text-fg-secondary">
					Représentation reconstituée, données fictives. Seule la route vers 8.8.8.8 est réelle
					(traceroute depuis un réseau domestique).
				</p>
			</section>

			{orion.sections.map(({ title, text }) => (
				<section
					key={title}
					aria-labelledby={`${title}-titre`}
					className={cn(grid, "mt-24 border-t border-line pt-6 lg:mt-40")}
				>
					<h2
						id={`${title}-titre`}
						className="col-span-4 text-h4 lg:sticky lg:top-(--size-nav) lg:col-span-3 lg:self-start"
					>
						{title}
					</h2>
					<p className="col-span-4 max-w-reading text-body text-pretty lg:col-span-7 lg:col-start-5">
						{text}
					</p>
				</section>
			))}

			<section
				aria-labelledby="resultats-titre"
				className={cn(grid, "mt-24 border-t border-line pt-6 lg:mt-40")}
			>
				<h2
					id="resultats-titre"
					className="col-span-4 text-h4 lg:sticky lg:top-(--size-nav) lg:col-span-3 lg:self-start"
				>
					Résultats
				</h2>
				<p className="col-span-4 max-w-reading text-lead text-pretty lg:col-span-7 lg:col-start-5">
					{orion.results}
				</p>
			</section>
		</main>
	);
}
