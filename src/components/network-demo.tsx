import {
	Camera,
	CircleAlert,
	Globe,
	HardDrive,
	Laptop,
	type LucideIcon,
	Monitor,
	Network,
	Printer,
	Router,
	Smartphone,
	Tv,
	Wifi,
} from "lucide-react";
import { type CSSProperties, useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	type Category,
	categories,
	type Kind,
	kindLabel,
	links,
	type NetNode,
	nodes,
	ROOT,
} from "#/content/orion";
import { pathToRoot, trace } from "#/lib/network";
import { cn } from "#/lib/utils";

const icons: Record<Kind, LucideIcon> = {
	internet: Globe,
	box: Router,
	wifi: Wifi,
	switch: Network,
	nas: HardDrive,
	phone: Smartphone,
	laptop: Laptop,
	tv: Tv,
	pc: Monitor,
	printer: Printer,
	camera: Camera,
};

type Status = "ok" | "failed" | "offline";
const statusLabel: Record<Status, string> = {
	ok: "en ligne",
	failed: "en panne",
	offline: "hors ligne",
};

const byId = new Map(nodes.map((n) => [n.id, n]));
const labelOf = (id: string) => byId.get(id)?.label ?? id;
const neighbors = (id: string) => links.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
const place = (n: NetNode): CSSProperties => ({ left: `${n.x / 8}%`, top: `${n.y / 4.8}%` });

export function NetworkDemo() {
	const [selected, setSelected] = useState<string | null>(null);
	const [down, setDown] = useState<ReadonlySet<string>>(new Set());
	const [query, setQuery] = useState("");
	const [category, setCategory] = useState<Category | null>(null);

	const parent = useMemo(() => trace(links, down, ROOT), [down]);
	const status = (id: string): Status =>
		down.has(id) ? "failed" : parent.has(id) ? "ok" : "offline";
	const path = selected ? pathToRoot(parent, selected) : [];

	const q = query.trim().toLowerCase();
	const filtering = q !== "" || category !== null;
	const matches = (n: NetNode) =>
		(category === null || n.category === category) &&
		(q === "" || `${n.label} ${kindLabel[n.kind]}`.toLowerCase().includes(q));
	const matchCount = nodes.filter(matches).length;

	const offline = nodes.filter((n) => status(n.id) === "offline");
	const current = selected ? byId.get(selected) : undefined;

	const toggleDown = (id: string) =>
		setDown((prev) => {
			const next = new Set(prev);
			if (!next.delete(id)) next.add(id);
			return next;
		});

	const linkClass = (a: string, b: string) =>
		(path.includes(a) && parent.get(a) === b) || (path.includes(b) && parent.get(b) === a)
			? "stroke-accent"
			: status(a) === "ok" && status(b) === "ok"
				? "stroke-line-strong"
				: "stroke-line";

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-wrap items-center gap-4">
				<label className="contents">
					<span className="sr-only">Rechercher un équipement</span>
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Rechercher un équipement"
						className="h-(--size-control-sm) w-full rounded-full border border-line-strong bg-canvas px-4 text-small text-fg placeholder:text-fg-secondary sm:w-auto"
					/>
				</label>
				<ul className="flex flex-wrap gap-2" aria-label="Filtrer par catégorie">
					{categories.map(({ id, label }) => (
						<li key={id}>
							<button
								type="button"
								aria-pressed={category === id}
								onClick={() => setCategory(category === id ? null : id)}
								className="inline-flex h-(--size-control-sm) items-center whitespace-nowrap rounded-full border border-line-strong px-4 font-mono text-meta-sm text-fg-secondary transition-colors duration-(--duration-fast) ease-out hover:border-fg hover:text-fg aria-pressed:border-inverse aria-pressed:bg-inverse aria-pressed:text-fg-inverse"
							>
								{label}
							</button>
						</li>
					))}
				</ul>
				<p className="font-mono text-meta text-fg-secondary">
					{filtering
						? `${matchCount} sur ${nodes.length} équipements`
						: `${nodes.length} équipements`}
				</p>
			</div>

			<div className="relative aspect-square overflow-hidden rounded-md border border-line bg-raised md:aspect-16/10">
				<svg
					viewBox="0 0 800 480"
					preserveAspectRatio="none"
					aria-hidden="true"
					className="absolute inset-0 size-full"
				>
					{links.map(([a, b]) => {
						const from = byId.get(a);
						const to = byId.get(b);
						if (!from || !to) return null;
						const cls = linkClass(a, b);
						return (
							<line
								key={`${a}-${b}`}
								x1={from.x}
								y1={from.y}
								x2={to.x}
								y2={to.y}
								strokeWidth={cls === "stroke-accent" ? 2 : 1.5}
								vectorEffect="non-scaling-stroke"
								className={cls}
							/>
						);
					})}
				</svg>
				<ul className="absolute inset-0">
					{nodes.map((n) => {
						const s = status(n.id);
						const isSelected = n.id === selected;
						const dim = filtering && !matches(n);
						const Icon = s === "failed" ? CircleAlert : icons[n.kind];
						return (
							<li
								key={n.id}
								className="absolute -translate-x-1/2 -translate-y-1/2"
								style={place(n)}
							>
								<button
									type="button"
									aria-pressed={isSelected}
									aria-label={`${n.label}, ${statusLabel[s]}`}
									onClick={() => setSelected(isSelected ? null : n.id)}
									className="flex flex-col items-center gap-1 rounded-full"
								>
									<span
										className={cn(
											"flex size-(--size-control-sm) items-center justify-center rounded-full border bg-canvas transition-colors duration-(--duration-fast) ease-out",
											isSelected
												? "border-inverse bg-inverse text-fg-inverse"
												: s === "failed"
													? "border-danger text-danger"
													: s === "offline" || dim
														? "border-line text-fg-disabled"
														: "border-line-strong text-fg",
										)}
									>
										<Icon strokeWidth={1.5} aria-hidden="true" className="size-(--size-icon-md)" />
									</span>
									<span
										className={cn(
											"hidden whitespace-nowrap font-mono text-meta-sm md:block",
											s === "offline" || dim ? "text-fg-disabled" : "text-fg-secondary",
											isSelected && "text-fg",
										)}
									>
										{n.label}
									</span>
								</button>
							</li>
						);
					})}
				</ul>
			</div>

			<p aria-live="polite" className="text-body">
				{down.size === 0
					? "Tous les équipements sont en ligne."
					: `${down.size} en panne, ${offline.length} hors ligne en conséquence${offline.length ? ` : ${offline.map((n) => n.label).join(", ")}.` : "."}`}
			</p>

			<div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-12">
				{current ? (
					<dl className="grid gap-4 lg:col-span-8 lg:grid-cols-2">
						<div>
							<dt className="font-mono text-meta text-fg-secondary">Équipement</dt>
							<dd className="text-h4">
								{current.label}
								<span className="sr-only">, </span>
								<span className="ml-2 font-mono text-meta font-regular text-fg-secondary">
									{kindLabel[current.kind]}
								</span>
							</dd>
						</div>
						<div>
							<dt className="font-mono text-meta text-fg-secondary">État</dt>
							<dd className="text-body">{statusLabel[status(current.id)]}</dd>
						</div>
						<div>
							<dt className="font-mono text-meta text-fg-secondary">Connecté à</dt>
							<dd className="text-body">{neighbors(current.id).map(labelOf).join(", ")}</dd>
						</div>
						<div>
							<dt className="font-mono text-meta text-fg-secondary">Chemin vers Internet</dt>
							<dd className="text-body">
								{path.length ? path.map(labelOf).join(" puis ") : "Aucun chemin"}
							</dd>
						</div>
					</dl>
				) : (
					<p className="text-body text-fg-secondary lg:col-span-8">
						Sélectionnez un équipement pour voir ses liaisons et son chemin jusqu'à Internet.
					</p>
				)}
				<div className="flex flex-wrap items-start gap-3 lg:col-span-4 lg:justify-end">
					{current && current.id !== ROOT && (
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={() => toggleDown(current.id)}
						>
							{down.has(current.id)
								? `Rétablir ${current.label}`
								: `Simuler une panne : ${current.label}`}
						</Button>
					)}
					{down.size > 0 && (
						<Button type="button" variant="secondary" size="sm" onClick={() => setDown(new Set())}>
							Rétablir le réseau
						</Button>
					)}
				</div>
			</div>
		</div>
	);
}
