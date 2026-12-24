import Graph from "graphology";
import {
	Camera,
	CircleAlert,
	Globe,
	Laptop,
	type LucideIcon,
	Monitor,
	Pause,
	Play,
	Printer,
	Radio,
	Router,
	Smartphone,
	Tv,
	Wifi,
} from "lucide-react";

import { type CSSProperties, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { asStyles, NetworkLegend } from "#/components/network-legend";
import { Button } from "#/components/ui/button";
import {
	HOP_COUNT,
	type HopRole,
	type Kind,
	kindLabel,
	links,
	type NetNode,
	nodes,
	ROOT,
	routeLinks,
	routeNodes,
} from "#/content/orion";
import { useMountEffect } from "#/hooks/use-mount-effect";
import { pathToRoot, trace } from "#/lib/network";
import { createTimeline, formatTime, SPEEDS, TIME_JUMPS, type Timeline } from "#/lib/traffic/clock";
import { DAY_SECONDS } from "#/lib/traffic/config";
import { activePeriod } from "#/lib/traffic/day";
import { type LinkState, linkTone, orionFrame, orionLinkStates } from "#/lib/traffic/link-state";
import { orionLinks } from "#/lib/traffic/orion";
import { type Flow, linkParticles, PARTICLES } from "#/lib/traffic/particles";
import { cn } from "#/lib/utils";

const icons: Record<Kind, LucideIcon> = {
	internet: Globe,
	box: Router,
	wifi: Wifi,
	tv: Tv,
	pc: Monitor,
	phone: Smartphone,
	laptop: Laptop,
	printer: Printer,
	hue: Radio,
	camera: Camera,
};

type Status = "ok" | "failed" | "offline";
const statusLabel: Record<Status, string> = {
	ok: "en ligne",
	failed: "en panne",
	offline: "sans connexion",
};

// La taille d'un saut dit son importance dans le réseau, d'après sa fonction supposée.
const roleSize: Record<HopRole, number> = {
	olt: 3,
	collecte: 4,
	bng: 6,
	"google-core": 6,
	peering: 8,
	border: 8,
	backbone: 11,
};
const flagged: { state: LinkState; label: string }[] = [
	{ state: "high", label: "Liaisons très utilisées" },
	{ state: "saturated", label: "Liaisons presque pleines ou pleines" },
	{ state: "down", label: "Connexions coupées" },
];

const byId = new Map(nodes.map((n) => [n.id, n]));
const allLinks = [...links, ...routeLinks];
const labels = new Map([...nodes, ...routeNodes].map((n) => [n.id, n.label]));
const hopTones = new Map(
	routeNodes.map((n) => [n.id, asStyles.find((s) => s.as === n.as)?.tone ?? "line-strong"]),
);
const labelOf = (id: string) => labels.get(id) ?? id;
const steps = new Map(routeNodes.map(({ id, shortLabel }) => [id, shortLabel]));
const shortLabelOf = (id: string) => steps.get(id) ?? labelOf(id);
const listFormat = new Intl.ListFormat("fr");
const names = (list: NetNode[]) => listFormat.format(list.map((n) => n.label));
const intact = trace(allLinks, new Set(), ROOT);
/** Appareils qui passent par `id` quand tout fonctionne. */
const dependents = (id: string) =>
	nodes.filter((n) => n.id !== id && pathToRoot(intact, n.id).includes(id));

/** Bilan des pannes, recalculé pour toute combinaison ; seul le scénario guidé a sa phrase dédiée. */
function outageSummary(down: ReadonlySet<string>, offline: NetNode[]) {
	if (down.size === 1 && down.has("ap"))
		return "Boîtier Asus en panne. Les deux ordinateurs, PC et PC 2, n'ont plus de connexion. La télé reste connectée, car elle passe directement par la box.";
	const failed = nodes.filter((n) => down.has(n.id));
	const connected = nodes.length - 1 - failed.length - offline.length; // sans la destination Google
	return [
		`En panne : ${names(failed)}.`,
		offline.length > 0 && `Sans connexion : ${names(offline)}.`,
		connected > 0
			? "Les autres appareils restent connectés."
			: "Plus aucun appareil n'est connecté.",
	]
		.filter(Boolean)
		.join(" ");
}

const neighbors = (id: string) =>
	allLinks.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));
// Décalages par rapport à la box, Y vers le bas. Le PC prolonge la branche de l’AP.
const fan = new Map<string, readonly [dx: number, dy: number, compactDy: number]>([
	["ap", [-150, 0, 0]],
	["pc 1", [-225, 80, 80]],
	["pc 2", [-170, 80, 125]],
	["living room tv", [-110, 80, 80]],
	["hue", [-60, 110, 140]],
	["camera", [0, 130, 185]],
	["iphone 1", [60, 125, 145]],
	["macbook air", [110, 100, 100]],
	["printer", [150, 70, 50]],
]);
const place = (n: NetNode): CSSProperties => {
	const offset = fan.get(n.id);
	return offset
		? { left: `${50 + offset[0] / 7}%`, top: `${50 + offset[1] / 5}%` }
		: { left: "50%", top: n.id === ROOT ? "7%" : "50%" };
};

// Le worker garde ses propres coordonnées : l’éventail ne perturbe pas les forces côté DNS.
function positionNetwork(simulation: Graph, display: Graph, compact: boolean) {
	const box = simulation.getNodeAttributes("box");
	display.updateEachNodeAttributes(
		(id, attrs) => {
			const offset = fan.get(id);
			if (!offset) {
				const { x, y } = simulation.getNodeAttributes(id);
				return { ...attrs, x, y };
			}
			const [dx, dy, compactDy] = offset;
			return {
				...attrs,
				x: box.x + dx,
				y: box.y - (compact ? compactDy : dy),
			};
		},
		{ attributes: ["x", "y"] },
	);
}

type View = { selected: string | null; down: ReadonlySet<string>; second: number };
/** Ce que dessinent les particules : débits livrés par lien et tailles lues dans les tokens ; la couleur est celle du lien. */
type Particles = {
	flows: Map<string, Flow>;
	/** Liens coupés, barrés d'une croix de couleur `cross`. */
	cut: ReadonlySet<string>;
	cross: string;
	radius: number;
	button: number;
};
type Projection = {
	graphToViewport(p: { x: number; y: number }): { x: number; y: number };
	scaleSize(size: number): number;
};

/** Repeint le graphe Sigma pour une vue donnée ; WebGL ne lit pas les variables CSS, on lit donc les tokens. */
function paint(graph: Graph, container: HTMLElement, { selected, down, second }: View): Particles {
	const path = new Set(selected ? pathToRoot(trace(allLinks, down, ROOT), selected) : []);
	const frame = orionFrame(second, down);
	const states = orionLinkStates(frame, down);
	const css = getComputedStyle(container);
	const token = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
	// La couleur ne dit que l'état du lien : ni la sélection ni la charge ne touchent l'épaisseur ou les tirets.
	graph.forEachEdge((edge, attrs) => {
		const color = token(linkTone[states.get(attrs.linkId) ?? "down"]);
		graph.mergeEdgeAttributes(edge, {
			color,
			gapColor: attrs.medium === "wifi" ? "transparent" : color,
		});
	});
	const ring = Number.parseFloat(css.getPropertyValue("--border-thick"));
	const labelStyle = {
		labelColor: token("fg-secondary"),
		labelFont: css.getPropertyValue("--font-mono").trim(),
		labelSize:
			Number.parseFloat(css.getPropertyValue("--text-meta-sm")) *
			Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
	};
	graph.forEachNode((id) => {
		// Un saut garde la couleur de son AS même sur le chemin actif : les liaisons suffisent à le montrer.
		// Le chemin sélectionné se lit au contour `focus` de ses nœuds, comme les boutons HTML.
		graph.mergeNodeAttributes(id, {
			...labelStyle,
			color: token(hopTones.get(id) ?? "line"),
			backdropVisibility: path.has(id) ? "visible" : "hidden",
			backdropBorderColor: token("focus"),
			backdropBorderWidth: ring,
			backdropPadding: ring,
		});
	});
	return {
		flows: new Map(frame.links.map((l) => [l.linkId, l])),
		cut: new Set([...states].filter(([, state]) => state === "down").map(([id]) => id)),
		cross: token("fg-secondary"),
		radius: ring,
		button: Number.parseFloat(css.getPropertyValue("--size-control-sm")) / 2,
	};
}

/**
 * Dessine les croix des liens coupés et les particules sur le canvas superposé, avec la projection de Sigma (alignée sur les boutons HTML).
 * `travelled` : pixels parcourus ; mouvement réduit → repères fixes en chevrons au lieu de points mobiles.
 */
function drawParticles(
	canvas: HTMLCanvasElement,
	sigma: Projection,
	graph: Graph,
	{ flows, cut, cross, radius, button }: Particles,
	travelled: number,
	reduced: boolean,
) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const dpr = window.devicePixelRatio || 1;
	const width = Math.round(canvas.clientWidth * dpr);
	const height = Math.round(canvas.clientHeight * dpr);
	if (canvas.width !== width || canvas.height !== height) {
		canvas.width = width;
		canvas.height = height;
	}
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
	// Dégagement d'une extrémité : le bouton HTML d'un équipement ou le disque Sigma d'un saut.
	// Les chevrons fixes, sans fondu, gardent une marge en plus.
	const clearance = (id: string, attrs: { displaySize?: number }) =>
		(byId.has(id) ? button : sigma.scaleSize(attrs.displaySize ?? 0)) + (reduced ? 2 * radius : 0);
	let index = 0;
	graph.forEachEdge((_edge, attrs, source, target, sourceAttrs, targetAttrs) => {
		// Nombre d'or : phases bien réparties, stables d'une image à l'autre (ordre des liens fixe).
		const phase = (index++ * 0.618) % 1;
		const from = sigma.graphToViewport(sourceAttrs as { x: number; y: number });
		const to = sigma.graphToViewport(targetAttrs as { x: number; y: number });
		if (cut.has(attrs.linkId)) {
			const [x, y, arm] = [(from.x + to.x) / 2, (from.y + to.y) / 2, 2 * radius];
			ctx.globalAlpha = 1;
			ctx.lineWidth = radius;
			ctx.strokeStyle = cross;
			ctx.beginPath();
			ctx.moveTo(x - arm, y - arm);
			ctx.lineTo(x + arm, y + arm);
			ctx.moveTo(x - arm, y + arm);
			ctx.lineTo(x + arm, y - arm);
			ctx.stroke();
			return;
		}
		const flow = flows.get(attrs.linkId);
		if (!flow) return;
		ctx.lineWidth = radius / 2;
		ctx.fillStyle = attrs.color;
		ctx.strokeStyle = attrs.color;
		const trim = [clearance(source, sourceAttrs), clearance(target, targetAttrs)] as const;
		for (const p of linkParticles(from, to, flow, reduced ? 0 : travelled, trim, phase)) {
			ctx.globalAlpha = reduced ? 1 : p.opacity;
			ctx.beginPath();
			if (reduced) {
				// Chevron fixe pointant dans le sens du trafic.
				const a = 2 * radius;
				ctx.moveTo(p.x + a * Math.cos(p.angle + 2.5), p.y + a * Math.sin(p.angle + 2.5));
				ctx.lineTo(p.x, p.y);
				ctx.lineTo(p.x + a * Math.cos(p.angle - 2.5), p.y + a * Math.sin(p.angle - 2.5));
				ctx.stroke();
			} else {
				ctx.moveTo(p.x + radius, p.y);
				ctx.arc(p.x, p.y, radius, 0, 2 * Math.PI);
				ctx.fill();
			}
		}
	});
}

export function NetworkDemo() {
	const [selected, setSelected] = useState<string | null>(null);
	// Horloge hors React : elle notifie au plus à 1 Hz, jamais à chaque image.
	const [timeline] = useState<Timeline>(() => createTimeline());
	const [clock, setClock] = useState(timeline.state);
	// Seconde simulée affichée : seule entrée temporelle du trafic.
	const simulatedSecond = Math.floor(clock.second);
	const [down, setDown] = useState<ReadonlySet<string>>(new Set());
	const [query, setQuery] = useState("");
	// Dernière panne levée : le bilan confirme le rétablissement jusqu'à la prochaine sélection.
	const [restored, setRestored] = useState(false);
	const title = useRef<HTMLHeadingElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const items = useRef(new Map<string, HTMLLIElement>());
	const graph = useRef<Graph | null>(null);
	// Copie de la vue pour les rappels Sigma et thème, qui vivent hors du rendu React.
	const view = useRef<View>({ selected, down, second: simulatedSecond });
	const overlay = useRef<HTMLCanvasElement>(null);
	const particles = useRef<Particles | null>(null);
	// Redessin des particules, fourni par le montage une fois Sigma prêt.
	const drawParticlesNow = useRef(() => {});

	const parent = useMemo(() => trace(allLinks, down, ROOT), [down]);
	const status = (id: string): Status =>
		down.has(id) ? "failed" : parent.has(id) ? "ok" : "offline";
	const path = selected ? pathToRoot(parent, selected) : [];
	const states = useMemo(
		() => orionLinkStates(orionFrame(simulatedSecond, down), down),
		[simulatedSecond, down],
	);
	const reports = flagged.flatMap(({ state, label }) => {
		const local: string[] = [];
		const remote: string[] = [];
		for (const { id, source, target } of orionLinks) {
			if (states.get(id) !== state) continue;
			const list = steps.has(source) || steps.has(target) ? remote : local;
			list.push(`${shortLabelOf(source)} – ${shortLabelOf(target)}`);
		}
		return local.length || remote.length ? [{ state, label, local, remote }] : [];
	});

	const q = query.trim().toLowerCase();
	const filtering = q !== "";
	const matches = (n: NetNode) =>
		`${n.label} ${n.alias ?? ""} ${kindLabel[n.kind]}`.toLowerCase().includes(q);
	const found = filtering ? nodes.filter(matches) : [];

	const offline = nodes.filter((n) => status(n.id) === "offline");
	const current = selected ? byId.get(selected) : undefined;
	const dependent = current && current.id !== ROOT ? dependents(current.id) : [];

	const repaint = () => {
		if (graph.current && stage.current)
			particles.current = paint(graph.current, stage.current, view.current);
		drawParticlesNow.current();
	};
	// Le graphe Sigma vit hors de React : chaque action met à jour l'état et le repeint directement.
	const update = (next: View) => {
		setSelected(next.selected);
		setDown(next.down);
		view.current = next;
		repaint();
	};
	const select = (id: string | null) => {
		setRestored(false);
		update({ ...view.current, selected: id });
	};
	// Le bouton utilisé disparaît avec l'action : le focus passe au titre de la fiche au lieu de se perdre.
	const thenReadPanel = (action: () => void) => {
		flushSync(action);
		title.current?.focus();
	};
	const toggleDown = (id: string) => {
		const next = new Set(down);
		if (!next.delete(id)) next.add(id);
		setRestored(next.size === 0);
		update({ ...view.current, down: next });
	};
	// Manipulation du curseur : l'avance est suspendue, puis lecture/pause revient tel quel.
	const holdDrag = () => timeline.hold("drag");
	const releaseDrag = () => timeline.release("drag");

	// Sigma (WebGL) dessine les liaisons ; les boutons HTML restent au-dessus pour les icônes et l'accessibilité.
	useMountEffect(() => {
		const container = stage.current;
		if (!container) return;
		const g = new Graph();
		for (const n of nodes) g.addNode(n.id, { x: n.x, y: -n.y, size: 16, displaySize: 1 }); // y de Sigma pointe vers le haut
		// Les sauts du traceroute n'existent que dans Sigma : points numérotés, sans bouton HTML.
		for (const n of routeNodes)
			g.addNode(n.id, {
				x: n.x,
				y: -n.y,
				size: roleSize[n.role],
				displaySize: roleSize[n.role],
				label: n.tag,
			});
		// Épaisseur unique pour tous les liens, quels que soient l'état, la charge ou la sélection.
		for (const l of orionLinks)
			g.addEdge(l.source, l.target, { medium: l.medium, linkId: l.id, size: 1.5 });
		const simulation = g.copy();
		const compact = matchMedia("(width < 48rem)");
		const position = () => positionNetwork(simulation, g, compact.matches);
		position();
		simulation.on("eachNodeAttributesUpdated", position);
		compact.addEventListener("change", position);
		let renderer: (Projection & { kill(): void }) | undefined;
		// Particules : la distance parcourue n'avance qu'en lecture, au temps réel écoulé (jamais au nombre d'images).
		const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
		let travelled = 0;
		let last = 0;
		let frameId = 0;
		const draw = () => {
			if (renderer && overlay.current && particles.current)
				drawParticles(
					overlay.current,
					renderer,
					g,
					particles.current,
					travelled,
					reducedMotion.matches,
				);
		};
		drawParticlesNow.current = draw;
		const tick = (now: number) => {
			travelled += (Math.max(0, now - last) / 1000) * PARTICLES.speedPxPerSecond;
			last = now;
			draw();
			frameId = requestAnimationFrame(tick);
		};
		// Boucle active seulement en lecture effective : arrêtée en pause, pendant un glisser, onglet masqué ou mouvement réduit.
		const animate = () => {
			const moving = renderer !== undefined && timeline.running() && !reducedMotion.matches;
			if (moving && !frameId) {
				last = performance.now();
				frameId = requestAnimationFrame(tick);
			} else if (!moving && frameId) {
				cancelAnimationFrame(frameId);
				frameId = 0;
				draw();
			}
		};
		const onReducedMotion = () => {
			animate();
			draw();
		};
		reducedMotion.addEventListener("change", onReducedMotion);
		let layout: { kill(): void } | undefined;
		let settle: ReturnType<typeof setTimeout> | undefined;
		let resized: ResizeObserver | undefined;
		let cancelled = false;
		// Import dynamique : Sigma touche à WebGL et le layout à un Web Worker, absents pendant le rendu serveur.
		Promise.all([
			import("sigma"),
			import("sigma/rendering"),
			import("graphology-layout-forceatlas2"),
			import("graphology-layout-forceatlas2/worker"),
		]).then(
			([
				{ default: Sigma, DEFAULT_STYLES },
				{ layerDashed },
				{ default: forceAtlas2 },
				{ default: FA2Layout },
			]) => {
				if (cancelled) return;
				const sigma = new Sigma(g, container, {
					primitives: {
						edges: {
							layers: [
								layerDashed({
									dashSize: { value: 3, mode: "relative" },
									gapSize: { value: 2, mode: "relative" },
									gapColor: { attribute: "gapColor" },
								}),
							],
							variables: { gapColor: { type: "color", default: "transparent" } },
						},
					},
					styles: {
						edges: { ...DEFAULT_STYLES.edges, gapColor: { attribute: "gapColor" } },
						nodes: {
							...DEFAULT_STYLES.nodes,
							// size sert au layout (rayon du bouton HTML pour l'anti-chevauchement) ; displaySize à l'écran.
							size: { attribute: "displaySize" },
							labelColor: { attribute: "labelColor" },
							labelFont: { attribute: "labelFont" },
							labelSize: { attribute: "labelSize" },
							labelVisibility: "visible",
							labelPosition: "above",
							// Aucun effet au survol : le halo ne sert qu'au contour du chemin sélectionné (paint).
							backdropVisibility: { attribute: "backdropVisibility" },
							backdropColor: "transparent",
							backdropShadowBlur: 0,
							backdropBorderColor: { attribute: "backdropBorderColor" },
							backdropBorderWidth: { attribute: "backdropBorderWidth" },
							backdropPadding: { attribute: "backdropPadding" },
							backdropArea: "node",
							depth: "nodes",
						},
					},
					settings: {
						stagePadding: 40,
						// La molette fait défiler la page ; zoomer demande Ctrl (Windows) ou ⌘ (Mac), Sigma affiche le message.
						gestureTarget: "shared",
						sharedGestureWheelMessage: "Maintenez Ctrl et utilisez la molette pour zoomer",
						sharedGestureAppleWheelMessage: "Maintenez ⌘ et utilisez la molette pour zoomer",
						sharedGestureTouchMessage: "Utilisez deux doigts pour déplacer le graphe",
					},
				});
				sigma.on("afterRender", () => {
					g.forEachNode((id, attrs) => {
						const li = items.current.get(id);
						if (!li) return;
						const { x, y } = sigma.graphToViewport(attrs as { x: number; y: number });
						li.style.left = `${x}px`;
						li.style.top = `${y}px`;
					});
					// Même projection que les boutons : alignés après layout, zoom, redimensionnement ou changement de densité.
					draw();
				});
				// Sigma n'écoute que `resize` de la fenêtre : une barre de défilement qui apparaît change aussi la largeur.
				resized = new ResizeObserver(() => sigma.scheduleRender());
				resized.observe(container);
				renderer = sigma;
				graph.current = g;
				repaint();
				animate();
				// Disposition par forces (ForceAtlas2) des sauts de la route, animée puis figée.
				const fa2 = new FA2Layout(simulation, {
					settings: {
						...forceAtlas2.inferSettings(simulation),
						scalingRatio: 30,
						adjustSizes: true,
					},
				});
				fa2.start();
				settle = setTimeout(() => fa2.stop(), 2000);
				layout = fa2;
			},
		);
		// Changement de thème : les tokens changent de valeur, on repeint.
		const observer = new MutationObserver(repaint);
		observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
		const mq = matchMedia("(prefers-color-scheme: dark)");
		mq.addEventListener("change", repaint);
		const unsubscribe = timeline.subscribe((next) => {
			setClock(next);
			animate();
			const second = Math.floor(next.second);
			if (second === view.current.second) return;
			view.current = { ...view.current, second };
			repaint();
		});
		// Onglet masqué : le temps s'arrête ; au retour, l'absence n'est pas rattrapée.
		const onVisibility = () =>
			document.hidden ? timeline.hold("hidden") : timeline.release("hidden");
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			unsubscribe();
			timeline.pause();
			cancelAnimationFrame(frameId);
			reducedMotion.removeEventListener("change", onReducedMotion);
			drawParticlesNow.current = () => {};
			document.removeEventListener("visibilitychange", onVisibility);
			cancelled = true;
			clearTimeout(settle);
			layout?.kill();
			resized?.disconnect();
			simulation.off("eachNodeAttributesUpdated", position);
			compact.removeEventListener("change", position);
			renderer?.kill();
			graph.current = null;
			observer.disconnect();
			mq.removeEventListener("change", repaint);
		};
	});

	return (
		<div className="flex flex-col gap-6">
			<search className="flex flex-wrap items-center gap-4">
				<label className="contents">
					<span className="sr-only">Rechercher un appareil</span>
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder="Rechercher un appareil"
						size={26}
						className="h-(--size-control-sm) w-full rounded-full border border-line-strong bg-canvas px-4 text-small text-fg placeholder:text-fg-secondary sm:w-auto"
					/>
				</label>
				{found.length > 0 && (
					<ul className="flex flex-wrap gap-2" aria-label="Appareils trouvés">
						{found.map((n) => (
							<li key={n.id}>
								<Button
									type="button"
									variant="secondary"
									size="sm"
									onClick={() =>
										thenReadPanel(() => {
											setQuery("");
											select(n.id);
										})
									}
								>
									{n.label}
								</Button>
							</li>
						))}
					</ul>
				)}
				<output className="text-small text-fg-secondary">
					{filtering && found.length === 0 && "Aucun appareil trouvé. Essayez « PC » ou « Box »."}
				</output>
			</search>

			<div className="relative aspect-3/4 overflow-hidden rounded-md border border-line bg-raised md:aspect-16/10">
				<div ref={stage} aria-hidden="true" className="absolute inset-0" />
				{/* Particules au-dessus des liaisons, sous les boutons, sans capter le pointeur. */}
				<canvas ref={overlay} className="pointer-events-none absolute inset-0 size-full" />
				<ul className="pointer-events-none absolute inset-0">
					{nodes.map((n) => {
						const s = status(n.id);
						const isSelected = n.id === selected;
						const onPath = path.includes(n.id);
						const dim = filtering && !matches(n);
						const Icon = s === "failed" ? CircleAlert : icons[n.kind];
						return (
							<li
								key={n.id}
								ref={(el) => {
									if (el) items.current.set(n.id, el);
									else items.current.delete(n.id);
								}}
								className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
								style={place(n)}
							>
								<button
									type="button"
									aria-pressed={isSelected}
									aria-label={`${n.label}, ${statusLabel[s]}`}
									onClick={() => select(isSelected ? null : n.id)}
									className="relative flex flex-col items-center rounded-full"
								>
									<span
										className={cn(
											"flex size-(--size-control-sm) items-center justify-center rounded-full border bg-canvas transition-colors duration-(--duration-fast) ease-out",
											onPath && "outline-2 outline-offset-2 outline-focus",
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
											"absolute top-full mt-1 hidden whitespace-nowrap bg-raised font-mono text-meta-sm md:block",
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

			<p className="text-small text-fg-secondary">
				Représentation reconstituée, données fictives. Certaines étapes vers Google proviennent
				d'une mesure réelle. Le trafic est simulé.
			</p>

			<section aria-labelledby="fiche-titre" className="flex flex-col gap-4">
				<div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
					<h3 id="fiche-titre" ref={title} tabIndex={-1} className="text-h4">
						{current
							? `${current.label}, ${statusLabel[status(current.id)]}`
							: "Choisissez un appareil"}
					</h3>
					{current && (
						<p className="font-mono text-meta text-fg-secondary">{kindLabel[current.kind]}</p>
					)}
				</div>
				{/* Ne dépend jamais de l'heure simulée : annoncé une fois par panne ou rétablissement. */}
				<p aria-live="polite" className="max-w-reading text-body text-pretty empty:hidden">
					{down.size > 0
						? outageSummary(down, offline)
						: restored && "Connexion rétablie. Tous les appareils peuvent de nouveau se connecter."}
				</p>
				{!current && (
					<p className="max-w-reading text-body text-pretty">
						Choisissez-le sur la carte ou par son nom pour suivre son trajet. Vous pouvez commencer
						par le PC : par quel appareil passe-t-il pour rejoindre la box ?
					</p>
				)}
				{current?.id === ROOT && (
					<p className="max-w-reading text-body text-pretty">
						C'est la destination des trajets de cette démo : un service de Google.
					</p>
				)}
				{current && dependent.length > 0 && status(current.id) === "ok" && (
					<p className="max-w-reading text-body text-pretty">
						{names(dependent)} passent par cet appareil pour se connecter.
					</p>
				)}
				{current && status(current.id) === "offline" && (
					<p className="max-w-reading text-body text-pretty">
						Cet appareil fonctionne, mais il ne peut plus joindre le service de Google.
					</p>
				)}
				{current && current.id !== ROOT && path.length > 0 && (
					<>
						<ol aria-label="Trajet" className="flex flex-wrap gap-x-2 gap-y-1 text-body">
							{[
								...path.filter((id) => id !== ROOT && byId.has(id)).map(labelOf),
								"Réseau de l'opérateur",
								"Google",
							].map((step, i) => (
								<li key={step} className="flex gap-2">
									{i > 0 && <span aria-hidden="true">→</span>}
									{step}
								</li>
							))}
						</ol>
						<details>
							<summary className="cursor-pointer py-2 text-body">Voir toutes les étapes</summary>
							<ol className="mt-2 flex list-inside list-decimal flex-col gap-1 font-mono text-meta wrap-anywhere text-fg-secondary">
								{path.map((id) => (
									<li key={id}>{labelOf(id)}</li>
								))}
							</ol>
							<p className="mt-4 text-small text-fg-secondary">
								Relié directement à : {neighbors(current.id).map(labelOf).join(", ")}. Étapes
								comptées par la mesure depuis la box, Google compris : {HOP_COUNT}.
							</p>
						</details>
					</>
				)}
				{current?.id === "pc 1" && down.size === 0 && (
					<p className="max-w-reading text-body text-pretty">
						Le PC passe par le boîtier Asus. Si ce boîtier s'arrête, la télé perdra-t-elle aussi sa
						connexion ?
					</p>
				)}
				<div className="flex flex-wrap gap-3">
					{!current && (
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={() => thenReadPanel(() => select("pc 1"))}
						>
							Sélectionner le PC
						</Button>
					)}
					{current?.id === "pc 1" && down.size === 0 && (
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={() => thenReadPanel(() => select("ap"))}
						>
							Sélectionner le boîtier Asus
						</Button>
					)}
					{current && current.id !== ROOT && (
						<Button
							key="panne"
							type="button"
							variant="secondary"
							size="sm"
							onClick={() => toggleDown(current.id)}
						>
							{down.has(current.id)
								? `Rétablir : ${current.label}`
								: `Simuler une panne : ${current.label}`}
						</Button>
					)}
					{down.size > 0 && (
						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={() =>
								thenReadPanel(() => {
									setRestored(true);
									update({ ...view.current, down: new Set() });
								})
							}
						>
							Rétablir le réseau
						</Button>
					)}
				</div>
			</section>

			<NetworkLegend />

			<section
				aria-labelledby="journee-titre"
				className="flex flex-col gap-4 border-t border-line pt-6"
			>
				<h3 id="journee-titre" className="text-h4">
					La circulation au fil de la journée
				</h3>
				<p className="max-w-reading text-body text-pretty">
					Déplacez le curseur pour voir comment les connexions sont utilisées à différentes heures.
				</p>
				<div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
					<p className="font-mono text-meta text-fg-secondary">Heure simulée</p>
					<p className="text-h4 tabular-nums">{formatTime(simulatedSecond)}</p>
					<p className="font-mono text-meta text-fg-secondary">
						{activePeriod(simulatedSecond).name}
					</p>
				</div>
				{/* Pas d'aria-live : ce bilan suit la timeline et ne doit pas être annoncé à chaque seconde. */}
				{reports.length > 0 ? (
					<ul className="flex flex-col gap-1 text-body" aria-label="État des liaisons">
						{reports.map(({ state, label, local, remote }) => (
							<li key={state}>
								{local.length > 0 && (
									<p>
										{label} : {local.join(", ")}
									</p>
								)}
								{remote.length > 0 && (
									<details>
										<summary className="cursor-pointer py-2">
											{label} au-delà de la box : {remote.length}
										</summary>
										<ul className="text-small text-fg-secondary">
											{remote.map((connection) => (
												<li key={connection}>{connection}</li>
											))}
										</ul>
									</details>
								)}
							</li>
						))}
					</ul>
				) : (
					<p className="text-body">Aucune liaison chargée ou coupée.</p>
				)}
				<label className="flex flex-col gap-2">
					<span className="sr-only">Heure simulée sur 24 heures</span>
					<input
						type="range"
						min={0}
						max={DAY_SECONDS - 60}
						step={60}
						value={simulatedSecond - (simulatedSecond % 60)}
						aria-valuetext={formatTime(simulatedSecond)}
						onChange={(e) => timeline.seek(Number(e.target.value))}
						onPointerDown={holdDrag}
						onPointerUp={releaseDrag}
						onPointerCancel={releaseDrag}
						onBlur={releaseDrag}
						className="h-(--size-control-sm) w-full accent-fg"
					/>
				</label>
				<div>
					<Button type="button" variant="secondary" size="sm" onClick={timeline.toggle}>
						{clock.playing ? (
							<Pause strokeWidth={1.5} aria-hidden="true" />
						) : (
							<Play strokeWidth={1.5} aria-hidden="true" />
						)}
						{clock.playing ? "Mettre en pause" : "Lancer la journée"}
					</Button>
				</div>
				<details>
					<summary className="cursor-pointer py-2 text-body">Régler la lecture</summary>
					<div className="mt-2 flex flex-wrap items-center gap-3">
						<ul className="flex flex-wrap gap-2" aria-label="Vitesse">
							{SPEEDS.map((speed) => (
								<li key={speed}>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										aria-pressed={clock.speed === speed}
										onClick={() => timeline.setSpeed(speed)}
										className="font-mono aria-pressed:border-inverse aria-pressed:bg-inverse aria-pressed:text-fg-inverse"
									>
										×{speed}
									</Button>
								</li>
							))}
						</ul>
						<ul className="flex flex-wrap gap-2" aria-label="Aller à l'heure">
							{TIME_JUMPS.map(({ label, second }) => (
								<li key={label}>
									<Button
										type="button"
										variant="secondary"
										size="sm"
										onClick={() => timeline.seek(second)}
									>
										{label} {formatTime(second)}
									</Button>
								</li>
							))}
						</ul>
					</div>
				</details>
			</section>
		</div>
	);
}
