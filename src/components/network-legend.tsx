// Légende de la démo Orion : trois repères toujours visibles, le reste à ouvrir (DESIGN.md §7.2).
import { Monitor } from "lucide-react";
import type { ReactNode } from "react";
import { type LinkState, LOAD_THRESHOLDS } from "#/lib/traffic/link-state";
import { cn } from "#/lib/utils";

// La couleur d'un saut dit à quel AS il appartient ; `fill` répète `tone` pour la légende HTML.
export const asStyles: { as: number | null; label: string; tone: string; fill: string }[] = [
	{
		as: 5410,
		label: "Bouygues Telecom (AS5410), l'opérateur de la connexion utilisée pour cette démo",
		tone: "as-operator",
		fill: "fill-as-operator",
	},
	{ as: 15169, label: "Google (AS15169)", tone: "success", fill: "fill-success" },
	{ as: null, label: "Réseau non identifié", tone: "line-strong", fill: "fill-line-strong" },
];

const percent = (ratio: number) => `${Math.round(ratio * 100)} %`;
const loads: { state: LinkState; label: string; share: string; stroke: string }[] = [
	{
		state: "normal",
		label: "Normale",
		share: `moins de ${percent(LOAD_THRESHOLDS.high)} de la capacité`,
		stroke: "stroke-line-strong",
	},
	{
		state: "high",
		label: "Élevée",
		share: `de ${percent(LOAD_THRESHOLDS.high)} à moins de ${percent(LOAD_THRESHOLDS.saturated)}`,
		stroke: "stroke-load-high",
	},
	{
		state: "saturated",
		label: "Presque pleine ou pleine",
		share: `à partir de ${percent(LOAD_THRESHOLDS.saturated)}`,
		stroke: "stroke-danger",
	},
	{ state: "down", label: "Coupée", share: "aucun passage utilisable", stroke: "stroke-line" },
];

/** Échantillon du trait dessiné par Sigma : même épaisseur, tirets pour le Wi-Fi, croix si coupé. */
function Line({ stroke, dashed, cut }: { stroke: string; dashed?: boolean; cut?: boolean }) {
	return (
		<svg viewBox="0 0 40 12" aria-hidden="true" className="h-3 w-10 shrink-0 fill-none">
			<path
				d="M0 6H40"
				strokeWidth="1.5"
				strokeDasharray={dashed ? "4.5 3" : undefined}
				className={stroke}
			/>
			{cut && <path d="M16 2l8 8M16 10l8-8" strokeWidth="2" className="stroke-fg-secondary" />}
		</svg>
	);
}

function Device({ onPath }: { onPath?: boolean }) {
	return (
		<span
			className={cn(
				"flex size-(--size-control-sm) items-center justify-center rounded-full border border-line-strong bg-canvas",
				onPath && "outline-2 outline-offset-2 outline-focus",
			)}
		>
			<Monitor strokeWidth={1.5} aria-hidden="true" className="size-(--size-icon-md)" />
		</span>
	);
}

function Question({ title, children }: { title: string; children: ReactNode }) {
	return (
		<details className="border-t border-line py-2">
			<summary className="cursor-pointer py-2 text-body">{title}</summary>
			<div className="flex max-w-reading flex-col gap-4 pt-2 pb-4 text-small text-pretty text-fg-secondary">
				{children}
			</div>
		</details>
	);
}

const item = "flex items-center gap-2";

export function NetworkLegend() {
	return (
		<section
			aria-labelledby="legende-titre"
			className="flex flex-col gap-6 border-t border-line pt-6"
		>
			<h3 id="legende-titre" className="text-h4">
				Comment lire la carte ?
			</h3>
			<div className="grid gap-6 text-small text-fg-secondary lg:grid-cols-3">
				<div className="flex flex-col gap-3">
					<h4 className="text-body font-semibold text-fg">Appareils</h4>
					<div className="flex gap-4">
						<Device />
						<Device onPath />
					</div>
					<p>Le contour montre par où passe la connexion choisie.</p>
				</div>
				<div className="flex flex-col gap-3">
					<h4 className="text-body font-semibold text-fg">Connexions</h4>
					<ul className="flex flex-col gap-2">
						<li className={item}>
							<Line stroke="stroke-line-strong" />
							Câble
						</li>
						<li className={item}>
							<Line stroke="stroke-line-strong" dashed />
							Wi-Fi
						</li>
					</ul>
				</div>
				<div className="flex flex-col gap-3">
					<h4 className="text-body font-semibold text-fg">Utilisation</h4>
					<ul className="flex flex-col gap-2">
						{loads.map(({ state, label, stroke }) => (
							<li key={state} className={item}>
								<Line stroke={stroke} cut={state === "down"} />
								{label}
							</li>
						))}
					</ul>
					<p>Un trait rouge est très utilisé, mais il n'est pas coupé.</p>
				</div>
			</div>
			<p className="max-w-reading text-small text-pretty text-fg-secondary">
				<span className="motion-reduce:hidden">
					Lancez la journée pour voir les données circuler : les points montrent dans quel sens
					elles vont.
				</span>
				<span className="hidden motion-reduce:inline">
					Les flèches montrent dans quel sens circulent les données.
				</span>{" "}
				Au-delà de la box, certaines liaisons, leur capacité et le trafic des autres abonnés sont
				estimés.
			</p>
			<div className="border-b border-line">
				<Question title="Que représentent les ronds de couleur ?">
					<p>
						Les données traversent plusieurs réseaux avant d'arriver à destination. Chaque rond est
						une étape, et sa couleur indique qui gère le réseau à cet endroit :
					</p>
					<ul className="flex flex-col gap-2">
						{asStyles.map(({ label, fill }) => (
							<li key={label} className={item}>
								<svg viewBox="0 0 8 8" aria-hidden="true" className={cn("size-3 shrink-0", fill)}>
									<circle cx="4" cy="4" r="4" />
								</svg>
								{label}
							</li>
						))}
					</ul>
					<p>
						Cet opérateur est celui de ma connexion personnelle : ce n'est pas le réseau représenté
						dans Orion. Le numéro d'AS (« système autonome ») identifie un réseau géré selon des
						règles communes.
					</p>
					<p>
						Le chiffre sur un rond est le rang de l'étape. Plusieurs ronds de même rang sont des
						passages possibles. La taille illustre le rôle supposé de l'équipement, pas sa vitesse.
					</p>
				</Question>
				<Question title="Pourquoi certaines lignes changent-elles de couleur ?">
					<p>
						Comme une route, une connexion peut être peu fréquentée ou presque pleine. La couleur
						indique la part de sa capacité utilisée.
					</p>
					<ul className="flex flex-col gap-2">
						{loads.map(({ state, label, share, stroke }) => (
							<li key={state} className={item}>
								<Line stroke={stroke} cut={state === "down"} />
								{label} : {share}
							</li>
						))}
					</ul>
					<p>
						Plus les points sont rapprochés, plus il passe de données dans ce sens. Leur vitesse ne
						représente pas celle de la connexion.
					</p>
				</Question>
				<Question title="Comment connaît-on le trajet jusqu'à Google ?">
					<p>
						La destination est le service DNS de Google, qui aide les appareils à trouver l'adresse
						d'un site à partir de son nom. C'est un exemple, pas un passage obligé pour tout
						Internet.
					</p>
					<p>
						Une mesure appelée « traceroute » a permis de repérer certaines étapes. Un « ? » indique
						une étape ajoutée pour expliquer le trajet. Une étape non identifiée n'est pas forcément
						en panne.
					</p>
				</Question>
			</div>
		</section>
	);
}
