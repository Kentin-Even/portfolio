import { ExternalLink, textLink } from "#/components/links";
import { socials } from "#/content/home";

export function SiteFooter() {
	return (
		<footer className="mx-auto w-full max-w-content px-4 md:px-6 lg:px-12">
			<div className="flex flex-wrap items-center justify-between gap-6 border-t border-fg py-8">
				<p className="text-small text-fg-secondary">© {new Date().getFullYear()} Kentin Even</p>
				<ul className="flex flex-wrap items-center gap-6 text-small">
					{socials.map((s) => (
						<li key={s.href}>
							<ExternalLink {...s} />
						</li>
					))}
					<li>
						<a href="#contenu" className={textLink}>
							Haut de page
						</a>
					</li>
				</ul>
			</div>
		</footer>
	);
}
