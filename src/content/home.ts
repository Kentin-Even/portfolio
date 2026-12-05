// Contenu de la page d'accueil. Les entrées marquées TODO sont des emplacements à remplacer
// par des informations réelles (DESIGN.md §9 : uniquement des faits vrais et attribuables).

export const email = "kentineven02@gmail.com"; // TODO: adresse réelle

export const lead =
	"Développeur full-stack TypeScript\u00a0: je conçois des applications web rapides, accessibles et faciles à faire évoluer."; // TODO: relire

export type Social = { label: string; href: string };

// TODO: ajouter LinkedIn et le CV (PDF) quand les URL existent.
export const socials: Social[] = [
	{ label: "GitHub", href: "https://github.com/Kentin-Even" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/kentineven/" },
	{ label: "CV", href: "/CV-Kentin-Even.pdf" },
];

export type Project = {
	title: string;
	role: string;
	year: string;
	/** Ce que le projet permet de faire, 140 caractères max. */
	result: string;
	/** 3 maximum. */
	tags: string[];
	/** Trois nœuds du schéma ; le dernier lien est le chemin actif. */
	schema: [string, string, string];
	/** Absent : étude de cas à venir (carte désactivée). */
	href?: string;
};

export const projects: Project[] = [
	{
		title: "Orion",
		role: "Développeur full-stack",
		year: "2026",
		result:
			"Visualiser un réseau comme un graphe, le filtrer et mesurer l'impact d'une panne. Démo sur un réseau fictif.",
		tags: ["TypeScript", "React", "Neo4j"], // TODO: garder uniquement ce qui est utilisé dans Orion
		schema: ["Réseau", "Graphe", "Impact"],
		href: "/projets/orion",
	},
	{
		title: "Portfolio Braise",
		role: "Conception et développement",
		year: "2026",
		result:
			"Un site rendu côté serveur dont chaque valeur visuelle vient d'un token et bascule seule entre clair et sombre.",
		tags: ["TanStack Start", "Tailwind CSS", "Drizzle"],
		schema: ["Tokens", "Thème", "Pages"],
	},
	// TODO: remplacer par de vrais projets (3 à 5 au total, ordre = pertinence).
	{
		title: "Projet à renseigner",
		role: "Rôle à renseigner",
		year: "2025",
		result: "Une phrase qui dit ce que le projet permet de faire.",
		tags: ["React", "Node.js", "PostgreSQL"],
		schema: ["Client", "API", "Base"],
	},
	{
		title: "Projet à renseigner",
		role: "Rôle à renseigner",
		year: "2024",
		result: "Une phrase qui dit ce que le projet permet de faire.",
		tags: ["TypeScript", "Docker"],
		schema: ["Source", "Service", "Sortie"],
	},
];

// Technologies maîtrisées d'abord dans chaque ligne. TODO: réordonner selon ton niveau réel.
export const stack: { domain: string; items: string }[] = [
	{ domain: "Langages", items: "TypeScript, JavaScript, Python, Java, SQL, Shell" },
	{ domain: "Frontend", items: "React, TanStack Start, Tailwind CSS, Ogma (Linkurious/WebGL)" },
	{ domain: "Backend", items: "Node.js, API REST, Spring Boot, FastAPI" },
	{ domain: "DevOps", items: "Docker, Git/GitHub, GitHub Actions (CI/CD)" },
	{ domain: "Tests", items: "Vitest, Playwright" },
	{ domain: "Base de données", items: "PostgreSQL, MySQL, Neo4j, ClickHouse" },
	{ domain: "Outils IA", items: "Claude Code, Cursor, T3 Code" },
];

export type Experience = {
	start: string;
	end: string;
	title: string;
	org: string;
	/** Une phrase d'impact, 160 caractères max. */
	impact: string;
};

// Antéchronologique. TODO: remplacer par le parcours réel.
export const experiences: Experience[] = [
	{
		start: "Septembre 2024",
		end: "Septembre 2026",
		title: "Développeur Full Stack (alternance)",
		org: "SFR (Direction Exécutive Réseau)",
		impact: "Développé l'application web Orion, jumeau numérique du réseau SFR.",
	},
	{
		start: "Septembre 2023",
		end: "Septembre 2024",
		title: "Développeur / Intégrateur outils Cybersécurité (alternance)",
		org: "SFR (Direction Exécutive Réseau)",
		impact:
			"Réduit de 50% le délai d'investigation des équipes support en développant une application web de consultation des logs de 4 000 équipements",
	},
];
