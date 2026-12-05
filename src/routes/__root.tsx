import bricolageLatin from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2?url";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { Cursor } from "#/components/cursor";
import { SiteFooter } from "#/components/site-footer";
import { SiteHeader } from "#/components/site-header";
import appCss from "../styles.css?url";

// Posé avant le premier rendu : thème choisi (sinon le système) et révélation du nom déjà jouée.
const bootScript = `try{var d=document.documentElement,t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.dataset.theme=t;if(sessionStorage.getItem("name-played"))d.dataset.namePlayed=""}catch(e){}`;

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "Kentin Even",
			},
		],
		scripts: [{ children: bootScript }],
		links: [
			{
				rel: "preload",
				href: bricolageLatin,
				as: "font",
				type: "font/woff2",
				crossOrigin: "anonymous",
			},
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		<html lang="fr" suppressHydrationWarning>
			<head>
				<HeadContent />
			</head>
			<body>
				<a
					href="#contenu"
					className="sr-only z-(--z-skip) rounded-full bg-canvas px-4 py-2 text-small text-fg focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
				>
					Aller au contenu
				</a>
				<SiteHeader />
				{children}
				<SiteFooter />
				<Cursor />
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
