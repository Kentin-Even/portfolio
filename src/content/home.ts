export const email = "kentineven02@gmail.com";

export const lead =
	"Développeur full-stack TypeScript, je transforme des données complexes en applications web simples à utiliser.";

export type Social = { label: string; href: string };

export const socials: Social[] = [
	{ label: "GitHub", href: "https://github.com/Kentin-Even" },
	{ label: "LinkedIn", href: "https://www.linkedin.com/in/kentineven/" },
	{ label: "Demander mon CV", href: `mailto:${email}?subject=Demande%20de%20CV` },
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
			"Une carte interactive pour explorer le réseau d'un opérateur et repérer les équipements touchés par une panne.",
		tags: ["TypeScript", "TanStack Start", "Neo4j"],
		schema: ["Réseau", "Graphe", "Impact"],
		href: "/projets/orion",
	},
	{
		title: "Application Syslog",
		role: "Développeur et intégrateur",
		year: "2024",
		result:
			"Les équipes support retrouvent au même endroit les événements enregistrés par les équipements pour comprendre un incident.",
		tags: ["Next.js", "Node.js", "MySQL"],
		schema: ["Équipements", "Journaux", "Recherche"],
	},
	{
		title: "Reconnaissance vestimentaire",
		role: "Vision par ordinateur et développement mobile",
		year: "2026",
		result:
			"Une application mobile reconnaît en temps réel trois catégories de vêtements dans les images de la caméra.",
		tags: ["YOLOv8", "FastAPI", "Flutter"],
		schema: ["Image", "Détection", "Vêtements"],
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
];

// Technologies maîtrisées d'abord dans chaque ligne. TODO: réordonner selon ton niveau réel.
export const stack: { domain: string; items: string }[] = [
	{ domain: "Langages", items: "TypeScript, JavaScript, Python, Java, SQL, Shell" },
	{
		domain: "Frontend",
		items: "React, TanStack Start, Next.js, Tailwind CSS, Ogma (WebGL), Leaflet, Sigma.js",
	},
	{ domain: "Backend", items: "Node.js, API REST, Spring Boot, FastAPI" },
	{ domain: "DevOps", items: "Docker, Git, GitLab CI, GitHub Actions" },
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

// Antéchronologique.
export const experiences: Experience[] = [
	{
		start: "Septembre 2024",
		end: "Septembre 2026",
		title: "Développeur Full Stack (alternance)",
		org: "SFR (Direction Exécutive Réseau)",
		impact:
			"J'ai développé Orion, l'application web qui permet aux ingénieurs d'explorer le jumeau numérique du réseau SFR et d'analyser les incidents.",
	},
	{
		start: "Septembre 2023",
		end: "Septembre 2024",
		title: "Développeur et intégrateur d'outils de cybersécurité (alternance)",
		org: "SFR (Direction Exécutive Réseau)",
		impact:
			"J'ai centralisé la consultation des journaux réseau dans une application web pour accélérer les investigations des équipes support.",
	},
];
