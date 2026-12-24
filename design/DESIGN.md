# DESIGN.md — Braise

Design system du portfolio de Kentin Even. Version 1.0.
Stack cible : TypeScript, TanStack Start, Tailwind CSS v4.

**Fichiers liés** : `tokens.json` (source DTCG), `theme.css` (variables CSS + configuration Tailwind v4), `styleguide.html` (référence visuelle). `tokens.json` et `theme.css` sont générés par le même script : ils ne divergent pas. En cas de doute entre ce document et `theme.css`, **`theme.css` fait foi pour les valeurs**, ce document fait foi pour les règles.

**Vocabulaire normatif** : MUST = obligatoire. MUST NOT = interdit. SHOULD = attendu sauf raison écrite en commentaire de code. MAY = autorisé. Chaque règle est suivie de son *pourquoi* : face à un cas non prévu, applique le pourquoi.

**Règle zéro** : toute valeur visuelle MUST venir d'un token (utilitaire Tailwind généré par `theme.css`, ou `var(--token)`). MUST NOT : valeur arbitraire Tailwind (`p-[13px]`, `text-[#ff0000]`), couleur hex/rgb/hsl en dur, utilitaire `dark:`. *Pourquoi : un token se change à un seul endroit et bascule seul entre les thèmes ; une valeur en dur casse les deux.*

---

## 1. Direction artistique

### Intention
Le site est une affiche typographique : le nom, immense, fait office d'image. Un seul point de couleur — le point ember qui termine le nom — se détache et devient le curseur. Tout le reste est du texte chaud sur fond chaud, structuré par des filets.

Cible : CTO, lead devs et recruteurs tech qui parcourent la page en moins de 30 secondes. Le design MUST donc servir la lecture en diagonale : titres de projets alignés sur le même bord gauche, une phrase de résultat par projet, métadonnées toujours au même endroit.

### Personnalité
| Adjectif | Traduction mesurable |
|---|---|
| Technique | Geist Mono pour toute métadonnée ; grille 12 colonnes visible par l'alignement ; filets `border` (1px) au lieu de fonds |
| Chaleureux | Neutres teintés (rampe `ash`, jamais de gris pur ni de noir pur) ; accent `ember` |
| Moderne | Bricolage Grotesque en graisse 800, approche serrée (`-0.05em` sur le nom) ; aucun ornement |

### Principes
1. **La typographie est le décor.** MUST NOT : formes décoratives (blobs, cercles, grilles de fond), dégradés, textures, illustrations d'ambiance. *Pourquoi : demande explicite du propriétaire ; l'identité repose sur le contraste d'échelle du texte.*
2. **Ember marque l'action, jamais la décoration.** L'aplat `accent` est réservé à : le curseur, le point du nom, le bouton primaire. MUST : au plus **un** bouton primaire visible par viewport. *Pourquoi : un seul point chaud guide l'œil vers l'action ; deux se neutralisent.*
3. **Des filets, pas des boîtes.** Le contenu se sépare par `border-t` ; `bg-raised` est réservé aux cadres média et blocs de code. MUST NOT : carte à fond plein, ombre. *Pourquoi : les fonds empilés créent du bruit et masquent la hiérarchie typographique.*
4. **Mono = métadonnée, sans = contenu.** Dates, rôles, tags, compteurs, libellés techniques en `font-mono` ; tout ce qui se lit comme une phrase en `font-sans`. *Pourquoi : le lecteur apprend en une section où trouver les faits.*
5. **Le mouvement répond, il ne s'annonce pas.** Une seule séquence non déclenchée par l'utilisateur : la révélation du nom au chargement. Tout autre mouvement répond à une action (survol, clic, focus). MUST NOT : apparition au scroll, parallaxe, animation en boucle. *Pourquoi : un lecteur pressé ne doit jamais attendre qu'un contenu apparaisse.*

---

## 2. Couleurs

### 2.1 Primitives
Définies dans `theme.css` (`--ash-*`, `--ember-*`, `--moss-*`, `--red-*`). MUST NOT être référencées dans un composant : elles n'ont pas d'utilitaire Tailwind. *Pourquoi : une primitive ne bascule pas entre light et dark.*

| Rampe | Rôle | Stops |
|---|---|---|
| `ash` | Neutres chauds | 50, 100, 200, 300, 400, 500, 600, 700, 800, 850, 900, 950 |
| `ember` | Accent | 300, 400, 600, 700 |
| `moss` | Succès | 400, 600 |
| `red` | Erreur | 400, 600 |

### 2.2 Tokens sémantiques
Seuls tokens de couleur autorisés. Utilitaire = préfixe Tailwind + nom (`bg-canvas`, `text-fg`, `border-line`, `decoration-accent-text`, `outline-focus`, `fill-accent`, `stroke-line-strong`).

| Token | Light | Dark | Usage (MUST) |
|---|---|---|---|
| `canvas` | ash-50 | ash-950 | Fond de page et de toute section |
| `raised` | ash-100 | ash-850 | Fond des cadres média et blocs de code uniquement |
| `inverse` | ash-900 | ash-100 | Fond du bouton secondaire survolé, du tag sélectionné, du segment actif |
| `fg` | ash-900 | ash-100 | Texte principal, titres |
| `fg-secondary` | ash-600 | ash-400 | Texte d'appoint, métadonnées |
| `fg-disabled` | ash-400 | ash-600 | Texte d'un élément désactivé |
| `fg-inverse` | ash-50 | ash-950 | Texte sur `inverse` |
| `line` | ash-200 | ash-800 | Filet de séparation, contour de cadre média |
| `line-strong` | ash-500 | ash-500 | Contour d'un contrôle interactif (bouton secondaire, tag, segment) |
| `accent` | ember-600 | ember-400 | Aplat : bouton primaire, curseur, point du nom, chemin actif d'un schéma |
| `accent-hover` | ember-700 | ember-300 | Aplat au survol et pressé |
| `on-accent` | ash-50 | ash-950 | Texte sur `accent` / `accent-hover` |
| `accent-text` | ember-600 | ember-400 | Soulignement de lien, texte de lien survolé |
| `focus` | ash-900 | ash-100 | Anneau de focus clavier |
| `success` | moss-600 | moss-400 | Texte de confirmation, second AS d'un schéma réseau (avec légende) |
| `as-operator` | #3390CF | #7CC4F2 | AS de l'opérateur dans un schéma réseau (avec légende), jamais du texte. Défini dans `src/styles.css` |
| `load-high` | #B87400 | #FFC53D | Lien en forte charge du graphe Orion (§7.2), jamais du texte. Défini dans `src/styles.css` |
| `danger` | red-600 | red-400 | Texte d'erreur, lien saturé du graphe Orion (§7.2) |

Il n'existe **que deux niveaux de texte** (`fg`, `fg-secondary`) plus `fg-disabled`. MUST NOT créer un troisième niveau avec `opacity`. *Pourquoi : l'opacité se multiplie avec le fond et fait tomber le contraste sous AA sur `raised`.*

### 2.3 Thèmes
- MUST : le thème suit `prefers-color-scheme` par défaut. Un choix manuel pose `data-theme="light"` ou `data-theme="dark"` sur `<html>` et est persisté (`localStorage`, clé `theme`). Le sélecteur a trois états : système, clair, sombre.
- MUST : appliquer `data-theme` par un script inline dans `<head>` avant le premier rendu. *Pourquoi : éviter le flash du mauvais thème en SSR.*
- MUST NOT : transition de couleur lors du changement de thème. *Pourquoi : animer tous les tokens à la fois provoque un scintillement.*

### 2.4 Contrastes vérifiés
Calculés (formule WCAG 2.x de luminance relative) par le script de build, qui échoue si une paire passe sous son minimum. Texte : 4.5:1 (AA). Composant d'interface et anneau de focus : 3:1 (WCAG 1.4.11).

| Mode | Premier plan | Fond | Ratio | Minimum | Usage |
|---|---|---|---|---|---|
| light | `fg` | `canvas` | 17.55:1 | 4.5:1 | Texte principal |
| light | `fg` | `raised` | 16.01:1 | 4.5:1 | Texte principal sur cadre |
| light | `fg-secondary` | `canvas` | 5.82:1 | 4.5:1 | Texte secondaire |
| light | `fg-secondary` | `raised` | 5.31:1 | 4.5:1 | Texte secondaire sur cadre |
| light | `accent-text` | `canvas` | 5.31:1 | 4.5:1 | Lien / texte ember |
| light | `accent-text` | `raised` | 4.85:1 | 4.5:1 | Texte ember sur cadre |
| light | `on-accent` | `accent` | 5.31:1 | 4.5:1 | Libellé bouton primaire |
| light | `on-accent` | `accent-hover` | 6.92:1 | 4.5:1 | Libellé bouton primaire survolé |
| light | `fg-inverse` | `inverse` | 17.55:1 | 4.5:1 | Libellé sur fond inverse |
| light | `line-strong` | `canvas` | 4.12:1 | 3:1 | Contour de contrôle |
| light | `line-strong` | `raised` | 3.75:1 | 3:1 | Contour de contrôle sur cadre |
| light | `accent` | `canvas` | 5.31:1 | 3:1 | Aplat ember (curseur, bouton) vs page |
| light | `focus` | `canvas` | 17.55:1 | 3:1 | Anneau de focus |
| light | `success` | `canvas` | 5.83:1 | 4.5:1 | Message de succès |
| light | `danger` | `canvas` | 6.21:1 | 4.5:1 | Message d'erreur |
| dark | `fg` | `canvas` | 16.72:1 | 4.5:1 | Texte principal |
| dark | `fg` | `raised` | 15.06:1 | 4.5:1 | Texte principal sur cadre |
| dark | `fg-secondary` | `canvas` | 7.06:1 | 4.5:1 | Texte secondaire |
| dark | `fg-secondary` | `raised` | 6.36:1 | 4.5:1 | Texte secondaire sur cadre |
| dark | `accent-text` | `canvas` | 6.76:1 | 4.5:1 | Lien / texte ember |
| dark | `accent-text` | `raised` | 6.09:1 | 4.5:1 | Texte ember sur cadre |
| dark | `on-accent` | `accent` | 6.76:1 | 4.5:1 | Libellé bouton primaire |
| dark | `on-accent` | `accent-hover` | 8.90:1 | 4.5:1 | Libellé bouton primaire survolé |
| dark | `fg-inverse` | `inverse` | 16.72:1 | 4.5:1 | Libellé sur fond inverse |
| dark | `line-strong` | `canvas` | 4.45:1 | 3:1 | Contour de contrôle |
| dark | `line-strong` | `raised` | 4.01:1 | 3:1 | Contour de contrôle sur cadre |
| dark | `accent` | `canvas` | 6.76:1 | 3:1 | Aplat ember (curseur, bouton) vs page |
| dark | `focus` | `canvas` | 16.72:1 | 3:1 | Anneau de focus |
| dark | `success` | `canvas` | 9.93:1 | 4.5:1 | Message de succès |
| dark | `danger` | `canvas` | 8.75:1 | 4.5:1 | Message d'erreur |

`fg-disabled` est exempté (WCAG 1.4.3, composants inactifs). `line` est décoratif : MUST NOT être le seul indice visuel d'un contrôle interactif — utiliser `line-strong`.

Paires autorisées — toute autre combinaison texte/fond est MUST NOT :
`fg`, `fg-secondary`, `accent-text` sur `canvas` ou `raised` · `on-accent` sur `accent` ou `accent-hover` · `fg-inverse` sur `inverse` · `success`, `danger` sur `canvas`.

### Do / Don't
| Do | Don't |
|---|---|
| `class="bg-canvas text-fg"` | `class="bg-white text-black"`, `bg-[#FFF8F0]` |
| Un bouton primaire par viewport | Deux aplats ember visibles ensemble |
| `text-fg-secondary` pour atténuer | `opacity-60` sur du texte |
| Erreur = `text-danger` + icône + message | Erreur signalée par la couleur seule (rouge et ember sont proches) |
| Laisser les tokens basculer | `dark:bg-…` |

---

## 3. Typographie

### 3.1 Polices
| Rôle | Police | Licence | Chargement |
|---|---|---|---|
| `font-sans` | Bricolage Grotesque (variable : `wght` 200–800, `opsz` 12–96) | SIL OFL 1.1 | `@fontsource-variable/bricolage-grotesque` |
| `font-mono` | Geist Mono (variable) | SIL OFL 1.1 | `@fontsource-variable/geist-mono` |

- MUST : auto-héberger via Fontsource, `font-display: swap`, précharger le fichier `woff2` latin de Bricolage Grotesque. *Pourquoi : le nom en `text-display` est le LCP ; pas de requête tierce, pas de texte invisible.*
- MUST : charger l'axe `wght` complet (200–800) de Bricolage Grotesque. *Pourquoi : la révélation du nom interpole la graisse de 200 à 800.*
- MUST : `font-optical-sizing: auto` (posé dans `theme.css`). *Pourquoi : l'axe `opsz` affine les formes en grand corps et les ouvre en petit.*
- MUST NOT : ajouter une troisième famille, utiliser l'italique. *Pourquoi : Bricolage Grotesque n'a pas d'italique ; un italique synthétique déforme les lettres.* Pour l'emphase : `font-semibold`.

### 3.2 Échelle
Ratio 1.25 (tierce majeure), base 1rem. Chaque utilitaire `text-*` applique **taille, interligne, approche et graisse** ensemble (définis dans `@theme`). MUST utiliser l'utilitaire de rôle seul ; MUST NOT le combiner avec `leading-*`, `tracking-*` ou une autre taille.

| Utilitaire | Taille | Interligne | Approche | Graisse | Usage (MUST) |
|---|---|---|---|---|---|
| `text-display` | clamp(4rem, 17vw, 13rem) | 0.86 | -0.05em | 800 | Nom dans le hero. Une seule occurrence sur le site |
| `text-h1` | clamp(2.441rem, 6vw, 3.815rem) | 1.0 | -0.04em | 800 | Titre d'étude de cas ; accroche de Contact |
| `text-h2` | clamp(1.953rem, 4.5vw, 3.052rem) | 1.05 | -0.035em | 800 | Titre de section |
| `text-h3` | 1.953rem | 1.1 | -0.02em | 600 | Titre de carte projet ; adresse e-mail |
| `text-h4` | 1.25rem | 1.3 | -0.01em | 600 | Intitulé de poste, sous-titre |
| `text-lead` | 1.25rem | 1.5 | 0 | 400 | Chapô, liste de la Stack |
| `text-body` | 1rem | 1.6 | 0 | 400 | Texte courant |
| `text-small` | 0.875rem | 1.5 | 0 | 400 | Liens de nav, légendes, footer |
| `text-meta` | 0.875rem | 1.4 | 0 | 400 | Métadonnées. MUST être combiné avec `font-mono` |
| `text-meta-sm` | 0.75rem | 1.4 | 0.01em | 400 | Tags, segments. MUST être combiné avec `font-mono` |

Graisses disponibles : `font-regular` (400), `font-semibold` (600), `font-extrabold` (800). `font-thin` (200) existe uniquement comme état initial de l'animation du nom.

### 3.3 Règles
- MUST : un seul `<h1>` par page ; hiérarchie `h1 > h2 > h3` sans saut. La balise suit la structure, l'utilitaire `text-*` suit le rôle visuel.
- MUST : largeur de texte courant ≤ `max-w-reading` (42rem, environ 70 caractères). *Pourquoi : au-delà, l'œil perd la ligne suivante.*
- MUST : casse de phrase partout (« Voir les projets »). MUST NOT : capitales forcées (`uppercase`), y compris sur les libellés mono. *Pourquoi : les capitales espacées ralentissent la lecture et sont un tic de gabarit.*
- MUST : `text-wrap: balance` (`text-balance`) sur `h1`–`h3`, `text-pretty` sur les paragraphes.
- MUST : chiffres tabulaires (`tabular-nums`) sur les dates du Parcours. *Pourquoi : aligner verticalement les années.*
- MUST NOT : colorer ou styler un seul mot d'un titre. La seule exception est le point ember du nom, qui est un composant (§8.9).
- SHOULD : séparer les métadonnées juxtaposées par un espacement (`gap-4`) plutôt que par un caractère séparateur. *Pourquoi : les lecteurs d'écran lisent les séparateurs.*

### Do / Don't
| Do | Don't |
|---|---|
| `<h2 class="text-h2 text-balance">Projets</h2>` | `<h2 class="text-4xl font-bold tracking-tight">` |
| `<p class="font-mono text-meta text-fg-secondary">Lead front</p>` | Métadonnée en `font-sans`, phrase en `font-mono` |
| « Voir les projets » | « VOIR LES PROJETS », « Voir Les Projets » |

---

## 4. Espacement, grille, breakpoints

### 4.1 Espacement
Base 4px (`--spacing: 0.25rem`). Pas autorisés (suffixe des utilitaires `p-`, `m-`, `gap-`, `space-`) :

| Pas | 1 | 2 | 3 | 4 | 6 | 7 | 8 | 10 | 12 | 16 | 24 | 32 | 40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| px | 4 | 8 | 12 | 16 | 24 | 28 | 32 | 40 | 48 | 64 | 96 | 128 | 160 |

MUST NOT utiliser un autre pas (`p-5`, `gap-9`, `mt-14`…). *Pourquoi : une échelle courte rend les écarts perceptibles et les rythmes comparables d'une section à l'autre.* Les pas 7 et 10 sont réservés aux hauteurs de contrôle (`--size-tag`, `--size-control-sm`).

| Usage | Valeur (MUST) |
|---|---|
| Entre icône et libellé | `gap-2` |
| Entre tags | `gap-2` |
| Entre éléments d'un bloc de texte | `gap-4` |
| Gouttière de grille | `gap-4`, puis `lg:gap-6` |
| Entre deux lignes de liste (padding vertical) | `py-6` |
| Entre deux cartes projet (padding vertical) | `py-12` |
| Sous un section header | `mb-12` |
| Padding vertical de section | `py-24`, puis `lg:py-40` |

### 4.2 Conteneur et grille
- Conteneur : `mx-auto w-full max-w-content px-4 md:px-6 lg:px-12` (`max-w-content` = 75rem).
- Grille : `grid grid-cols-4 gap-4 lg:grid-cols-12 lg:gap-6`.
- MUST : tout bloc commence sur une ligne de colonne ; le bord gauche du contenu est identique dans toutes les sections. *Pourquoi : c'est l'alignement gauche constant qui permet la lecture en diagonale.*
- MUST : texte aligné à gauche partout. MUST NOT : texte centré ou justifié.

### 4.3 Breakpoints
Mobile first. `sm` 40rem · `md` 48rem · `lg` 64rem · `xl` 80rem.
| Seuil | Changement |
|---|---|
| < `md` | Nav réduite (marque + bouton menu) ; tout en une colonne |
| ≥ `md` | Nav complète |
| ≥ `lg` | Grille 12 colonnes ; cartes projet et listes en deux zones |

MUST : aucun défilement horizontal de 320px à 1920px de large. MUST : cible tactile ≥ 40px de haut (`--size-control-sm`) pour tout contrôle hors texte courant.

### Do / Don't
| Do | Don't |
|---|---|
| `py-24 lg:py-40` entre sections | `py-20`, `my-[72px]` |
| `lg:col-span-5` / `lg:col-start-7 lg:col-span-6` | Largeurs en pourcentage ou en px |
| Alignement gauche | `text-center`, `mx-auto` sur un bloc de texte |

---

## 5. Rayons, bordures, ombres, z-index

| Token | Valeur | Usage (MUST) |
|---|---|---|
| `rounded-none` | 0 | Sections, lignes de liste, section header |
| `rounded-sm` | 4px | Zone de focus des liens texte |
| `rounded-md` | 12px | Cadres média, blocs de code |
| `rounded-full` | 9999px | Boutons, tags, segments, curseur, point du nom |

*Pourquoi cette répartition : rond = on peut agir dessus ; rectangle adouci = on regarde ; angle droit = structure.* MUST NOT appliquer `rounded-full` à un élément non interactif autre que le point du nom, ni `rounded-md` à un contrôle.

**Bordures** : `border` (1px, `--border-hairline`) pour filets et contours ; épaisseur 2px (`--border-thick` : `outline-2`, `decoration-2`) pour l'anneau de focus et le soulignement actif. MUST NOT : autre épaisseur, style `dashed`/`dotted` dans le produit.

**Ombres** : aucune. `--shadow-*` est vidé dans `theme.css` ; `shadow-*` MUST NOT être utilisé. *Pourquoi : la profondeur s'exprime par les filets (principe 3) ; une ombre réintroduirait des boîtes.*

**z-index** : `z-(--z-base)` 0 · `z-(--z-raised)` 10 · `z-(--z-nav)` 100 · `z-(--z-menu)` 200 · `z-(--z-cursor)` 900 · `z-(--z-skip)` 1000. MUST NOT : valeur numérique directe (`z-50`).

---

## 6. Motion

### 6.1 Tokens
| Token | Valeur | Usage |
|---|---|---|
| `--duration-instant` | 80ms | Retour de pression (`scale`) |
| `--duration-fast` | 150ms | Couleur, bordure, opacité au survol/focus |
| `--duration-base` | 250ms | Changement de taille du curseur, ouverture du menu |
| `--duration-slow` | 450ms | Zoom du média d'une carte |
| `--duration-reveal` | 800ms | Montée d'une lettre du nom |
| `--duration-stagger` | 45ms | Décalage entre deux lettres |
| `ease-out` | cubic-bezier(0.16, 1, 0.3, 1) | Tout ce qui entre ou répond à l'utilisateur |
| `ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | Déplacement d'un élément déjà visible (menu) |
| `--scale-press` | 0.97 | Bouton pressé |
| `--scale-media-hover` | 1.03 | Média de carte survolée |
| `--cursor-lerp` | 0.2 | Facteur d'interpolation du curseur par frame |

Syntaxe : `transition-colors duration-(--duration-fast) ease-out`.

### 6.2 Ce qui est animé (liste fermée)
| Élément | Déclencheur | Propriétés | Durée / easing |
|---|---|---|---|
| Nom du hero | Chargement, une fois | `transform`, `font-weight` par lettre | reveal + stagger / out |
| Point du nom | Fin de la séquence | `transform: scale` | base / out |
| Bouton, lien, tag, nav | hover, focus, active | couleurs, `transform: scale` | fast, instant / out |
| Média de carte | hover de la carte | `transform: scale` | slow / out |
| Curseur | déplacement, cible | `transform` | base / out + lerp |
| Filet bas de la nav | scroll > 8px | `border-color` | fast / out |
| Menu mobile | ouverture / fermeture | `opacity`, `transform` | base / in-out |
| Navigation entre pages | changement de route | fondu (View Transitions API), MAY | base / out |
| Particules du graphe Orion | bouton « Lancer la journée » de la timeline | position sur un canvas superposé | vitesse constante, sans easing (§7.2) |

MUST NOT animer autre chose. MUST animer uniquement `transform`, `opacity`, les couleurs et — pour le nom seulement — `font-weight`. *Pourquoi : ces propriétés ne déclenchent pas de recalcul de mise en page (le nom est l'exception assumée, bornée à 10 lettres pendant moins de 1,5 s).*

### 6.3 `prefers-reduced-motion: reduce`
- MUST : le nom s'affiche directement dans son état final (graisse 800, point visible).
- MUST : le curseur custom est désactivé, le curseur natif reste visible.
- MUST : pas de zoom média, pas de `scale` de pression, pas de défilement doux, pas de View Transition.
- MUST : les particules du graphe Orion ne se déplacent pas ; elles deviennent des chevrons fixes orientés dans le sens du trafic (§7.2).
- MAY : conserver les transitions de couleur. `theme.css` ramène par défaut toutes les durées à 0.01ms.
*Pourquoi : les mouvements de grande amplitude déclenchent des troubles vestibulaires ; un changement de couleur non.*

### Do / Don't
| Do | Don't |
|---|---|
| `motion-safe:hover:scale-(--scale-media-hover)` | `hover:scale-105`, `duration-300` |
| Contenu visible dès le chargement | `opacity-0` en attente d'un IntersectionObserver |
| Une séquence d'entrée : le nom | Fondu-glissé sur chaque section |

---

## 7. Iconographie et images

### 7.1 Icônes
- MUST : Lucide (`lucide-react`, licence ISC), `strokeWidth={1.5}`, couleur `currentColor`.
- Tailles : `size-(--size-icon-sm)` 16px dans le texte, `size-(--size-icon-md)` 20px dans un bouton icône, `size-(--size-icon-lg)` 24px maximum.
- MUST : une icône accompagne un libellé ou porte un `aria-label` ; décorative → `aria-hidden="true"`.
- MUST : `ArrowUpRight` uniquement sur les liens qui quittent le site. MUST NOT : flèche décorative en fin de bouton ou de lien interne. *Pourquoi : l'icône encode une information (sortie du site) ; ajoutée partout, elle n'en porte plus.*
- MUST NOT : emoji, logos de technologies en couleur. *Pourquoi : les logos de marque introduisent des couleurs hors palette ; la stack s'écrit en texte.*

### 7.2 Visuels de projet
Les projets réels sont souvent confidentiels : chaque visuel est une **représentation reconstituée** (même fonctionnalité, données et périmètre fictifs — par exemple un réseau local à la place du réseau de production).

- MUST : mentionner « Représentation reconstituée, données fictives » en légende (`text-small text-fg-secondary`) sur la page d'étude de cas. *Pourquoi : honnêteté envers le lecteur et protection de l'employeur.*
- MUST NOT : nom d'équipement, adresse IP, capture ou donnée réelle d'un système interne.
- MUST : cadre média = `overflow-hidden rounded-md border border-line bg-raised`, ratio `aspect-16/10` (carte) ou `aspect-video` (en-tête d'étude de cas).
- Deux types de visuels autorisés :
  1. **Schéma SVG inline** (préféré) : traits 1.5px, `stroke-line-strong` pour les liaisons, nœuds `fill-canvas stroke-fg`, **un seul** chemin actif en `stroke-accent` / `fill-accent`, libellés `font-mono text-meta-sm fill-fg-secondary`. *Pourquoi : un SVG tokenisé bascule light/dark et reste net.*
  2. **Capture d'une démo reconstituée** : fournie en deux versions (light, dark) ou sur fond neutre, AVIF avec repli WebP, `width`/`height` explicites, `loading="lazy"` sauf le premier visuel, `alt` rédigé dans la langue active.
- MUST NOT : mockup d'appareil (ordinateur, téléphone), ombre portée, inclinaison 3D, filtre de couleur.

#### Exception : graphe de trafic Orion
Limitée au graphe Sigma de la démo Orion (`src/components/network-demo.tsx`), où la couleur d'un lien porte une donnée : la pression sur sa capacité (utilisation), jamais le débit brut. Seuils dans `src/lib/traffic/link-state.ts`, inclusifs à gauche.

| État | Condition (priorité dans cet ordre) | Token |
|---|---|---|
| Indisponible | Une extrémité en panne ou sans chemin opérationnel | `line` |
| Normal, y compris au repos | Utilisation < 70 % | `line-strong` |
| Forte charge | 70 % à < 95 % | `load-high` |
| Saturation imminente ou atteinte | ≥ 95 % | `danger` |

- MAY : plusieurs liens `load-high` ou `danger` simultanés, par dérogation à la règle « un seul chemin actif » ci-dessus. *Pourquoi : la couleur signale un état mesuré ; le limiter à un lien mentirait sur le réseau.*
- MUST NOT : `accent` pour une charge. *Pourquoi : ember et `danger` sont trop proches pour distinguer « chargé » de « saturé ».*
- MUST : la route opérateur et Google porte aussi le trafic des autres abonnés ; ses capacités et charges (`src/lib/traffic/orion.ts`) sont supposées, et la légende le dit.
- MUST : un résumé textuel hors graphe liste les liens chargés, saturés et indisponibles, sans `aria-live` (il suit le temps simulé). *Pourquoi : la couleur n'est jamais le seul indice.*
- MUST : épaisseur identique pour tous les liens, quels que soient charge, débit, survol ou sélection ; trait plein pour le filaire, tirets courts pour le Wi-Fi uniquement (seule dérogation au « pas de `dashed` » du §5), jamais de tirets pour signaler une panne ou une charge.
- MUST NOT : chiffre (débit, pourcentage) sur un lien, même au survol, à la sélection ou en pause ; recolorer un lien parce qu'il est sélectionné. Le chemin sélectionné se signale par un contour `focus` sur ses nœuds et la liste textuelle du trajet.
- MUST : un lien indisponible porte une croix `fg-secondary` en son milieu, dessinée sur le canvas des particules. *Pourquoi : `line` et `line-strong` sont deux gris trop proches pour distinguer « coupé » de « normal ».*
- MUST : légende (`src/components/network-legend.tsx`) en trois repères toujours visibles (contour du trajet, support, utilisation), avec le sens des particules et les liaisons supposées ; les AS, les étapes et les seuils dans des `<details>` natifs fermés au départ. Les nœuds gardent leur couleur d'AS.
- MUST : dire que l'opérateur affiché est celui de la connexion de la démo, pas celui d'Orion.
- MUST : bilan d'une panne sous le graphe, en phrases, dans une zone `aria-live` indépendante de l'heure simulée.

**Particules de trafic (exception d'animation au principe 5 et au §6.2).** Seule animation en boucle du site, tolérée parce qu'elle est déclenchée par l'utilisateur : elle ne tourne que pendant la lecture de la timeline (pas de démarrage automatique) et s'arrête en pause, pendant la manipulation du curseur, onglet masqué et au démontage. Réglages et calculs purs dans `src/lib/traffic/particles.ts`.
- MUST : sens = direction du trafic (réception : de l'amont vers l'appareil ; envoi : vers Internet) ; densité = débit livré de ce sens, sur une échelle logarithmique bornée par paliers ; débit nul = aucune particule ; à débit égal, même espacement à l'écran quelle que soit la longueur du lien, sauf lien plus court que cet espacement : il garde une particule par sens. Les deux sens coexistants sont décalés de part et d'autre du trait.
- MUST : vitesse visuelle constante, indépendante de la vitesse de lecture, de la charge et de la latence ; une particule ne représente pas un paquet.
- MUST : couleur du lien porteur, donc de sa charge ; rayon `--border-thick` ; un seul `<canvas>` en `pointer-events-none` au-dessus des liaisons et sous les boutons, projeté comme eux par Sigma ; pas d'élément DOM par particule ; les particules s'arrêtent avant les équipements.
- MUST : fondu d'opacité à chaque extrémité du lien (`fadePx`) et départs décalés d'un lien et d'un sens à l'autre. *Pourquoi : des particules qui surgissent et disparaissent ensemble font clignoter les liens courts.*
- MUST : positions fonction pure de la distance parcourue en lecture (temps réel écoulé, jamais le nombre d'images) : figées en pause, instantané cohérent après un saut.
- MUST : `requestAnimationFrame` (60 i/s au plus), aucun rendu React par image.
- MUST NOT : faire varier la taille ou la vitesse d'une particule selon la charge ; couvrir les tirets Wi-Fi d'un trait continu.

---

## 8. Composants

Convention : états dans l'ordre default → hover → focus-visible → active → disabled. Le focus clavier est global (`theme.css`) : `outline-2 outline-focus outline-offset-2` sur `:focus-visible`. MUST NOT le supprimer (`outline-none`) sans le recréer sur un parent.

### 8.1 Bouton
Anatomie : conteneur pilule › [icône 20px optionnelle] › libellé (verbe à l'infinitif, 1 à 3 mots).
Base : `inline-flex items-center justify-center gap-2 h-(--size-control-md) px-6 rounded-full text-body font-semibold whitespace-nowrap transition-colors duration-(--duration-fast) ease-out motion-safe:active:scale-(--scale-press)`
Taille `sm` : `h-(--size-control-sm) px-4 text-small`.

| État | Primaire | Secondaire |
|---|---|---|
| default | `bg-accent text-on-accent` | `border border-line-strong text-fg` |
| hover | `hover:bg-accent-hover` | `hover:bg-inverse hover:border-inverse hover:text-fg-inverse` |
| focus-visible | anneau global | anneau global |
| active | `active:bg-accent-hover` + scale | `active:bg-inverse active:text-fg-inverse` + scale |
| disabled | `disabled:bg-raised disabled:text-fg-disabled disabled:border disabled:border-line disabled:cursor-not-allowed` | idem |

- MUST : `<button type="button">` pour une action, `<a>` pour une navigation. Jamais de `<div>` cliquable.
- MUST : un seul bouton primaire par viewport (principe 2). Les autres actions sont secondaires ou des liens.
- MUST NOT : largeur fixe. *Pourquoi : les libellés FR sont environ 20 % plus longs que les EN.*
- SHOULD : éviter l'état disabled ; préférer un bouton actif qui explique ce qui manque.

### 8.2 Lien
| État | Classes |
|---|---|
| default | `text-fg underline decoration-accent-text decoration-1 underline-offset-4 rounded-sm transition-colors duration-(--duration-fast) ease-out` |
| hover | `hover:text-accent-text hover:decoration-2` |
| focus-visible | anneau global |
| active | `active:text-accent-text active:decoration-fg active:decoration-2` |
| disabled | `<a aria-disabled="true">` sans `href` : `text-fg-disabled no-underline cursor-not-allowed` |

- Variante externe : `inline-flex items-center gap-1` + icône `ArrowUpRight` 16px, `target="_blank" rel="noreferrer"`.
- MUST : un lien dans du texte est toujours souligné. *Pourquoi : la couleur seule ne suffit pas à l'identifier (WCAG 1.4.1).*
- MUST NOT : état `visited` distinct. *Pourquoi : site de consultation courte ; un second style de lien brouille la palette.*
- MUST : l'intitulé nomme la destination (« Lire l'étude de cas »), jamais « cliquez ici ».

### 8.3 Navigation
Anatomie : `<header>` fixe › marque « Kentin Even » + point ember (lien vers le haut) › liens d'ancre (Projets, Stack, Parcours, Contact) › outils (sélecteur de langue, bouton thème, bouton menu < `md`).
Conteneur : `fixed inset-x-0 top-0 z-(--z-nav) h-(--size-nav) bg-canvas border-b border-transparent transition-colors duration-(--duration-fast)` ; après 8px de défilement : `border-line`.

| Élément | default | hover | focus-visible | active | courant / disabled |
|---|---|---|---|---|---|
| Lien de nav | `text-small text-fg-secondary` | `hover:text-fg` | anneau global | `active:text-accent-text` | `aria-current="true"` : `text-fg underline decoration-accent-text decoration-2 underline-offset-8` · `aria-disabled` : `text-fg-disabled` |
| Segment de langue | `font-mono text-meta-sm text-fg-secondary h-(--size-tag) px-3 rounded-full` dans un groupe `border border-line-strong rounded-full p-1` | `hover:text-fg` | anneau global | — | `aria-pressed="true"` : `bg-inverse text-fg-inverse` |
| Bouton icône (thème, menu) | `size-(--size-control-sm) rounded-full border border-line-strong` | `hover:bg-inverse hover:text-fg-inverse hover:border-inverse` | anneau global | scale | — |

- MUST : fond `bg-canvas` opaque. MUST NOT : flou d'arrière-plan, transparence. *Pourquoi : principe 1, et lisibilité garantie sur tout contenu.*
- MUST : `aria-current` suit la section visible (IntersectionObserver) ; `scroll-padding-top` = `--size-nav` (posé dans `theme.css`).
- MUST : premier élément focusable de la page = lien d'évitement « Aller au contenu » (`sr-only focus:not-sr-only`, `z-(--z-skip)`).
- MUST : le sélecteur de langue change la route (`/fr/…`, `/en/…`), met à jour `<html lang>` et conserve l'ancre. Chaque segment porte son attribut `lang`.
- Menu mobile (< `md`) : feuille plein écran `fixed inset-0 z-(--z-menu) bg-canvas`, liens en `text-h2`, focus piégé, fermeture par Échap, `aria-expanded` sur le bouton.

### 8.4 Carte projet
Anatomie : `<article>` › zone texte [méta (rôle, année) › titre `h3` contenant le lien › résultat en une phrase › tags] › cadre média.
Conteneur : `group relative grid gap-6 py-12 border-t border-line lg:grid-cols-12 lg:items-center` ; texte `lg:col-span-5 flex flex-col items-start gap-4` ; média `lg:col-start-7 lg:col-span-6`.

| État | Rendu |
|---|---|
| default | Méta `font-mono text-meta text-fg-secondary` ; titre `text-h3` sans soulignement ; résultat `text-body text-fg-secondary` |
| hover | Titre `group-hover:underline decoration-accent-text decoration-2 underline-offset-4` ; média `motion-safe:group-hover:scale-(--scale-media-hover)` (durée slow) ; curseur état « libellé » (§8.8) |
| focus-visible | Anneau sur l'article entier : `has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-focus has-[a:focus-visible]:outline-offset-2` ; le lien lui-même `outline-none` |
| active | Média revient à l'échelle 1 |
| disabled (étude à venir) | Pas de lien ; méta « À venir » ; tous les textes `text-fg-disabled` ; chemin actif du schéma en `stroke-line-strong` |

- MUST : toute la carte est cliquable via **un seul** lien — celui du titre, étendu par `after:absolute after:inset-0`. *Pourquoi : une seule tabulation et une seule annonce par carte au lecteur d'écran.*
- MUST : `data-cursor` = « Ouvrir » (FR) / « Open » (EN) sur l'article.
- MUST : la phrase de résultat dit ce que le projet permet de faire, en 140 caractères maximum. *Pourquoi : c'est la ligne lue pendant le scan de 30 secondes.*
- MUST : 3 tags maximum par carte ; la liste complète va dans l'étude de cas.
- MUST NOT : fond, bordure latérale ou ombre sur la carte ; numérotation des projets. *Pourquoi : les projets ne forment pas une séquence ; un numéro suggérerait un ordre qui n'existe pas.*

### 8.5 Tag techno
Base : `inline-flex items-center h-(--size-tag) px-3 rounded-full border border-line-strong font-mono text-meta-sm text-fg-secondary whitespace-nowrap`.
- Statique (`<span>` dans une `<ul>`) : un seul état.
- Filtrable (`<button aria-pressed>`), MAY être utilisé pour filtrer les projets :

| État | Classes |
|---|---|
| default | base |
| hover | `hover:text-fg hover:border-fg` |
| focus-visible | anneau global |
| active / sélectionné | `aria-pressed:bg-inverse aria-pressed:border-inverse aria-pressed:text-fg-inverse` |
| disabled | `disabled:text-fg-disabled disabled:border-line disabled:cursor-not-allowed` |

MUST NOT : tag à fond coloré, une couleur par technologie. *Pourquoi : principe 2 ; quinze pastilles colorées concurrencent l'unique accent.*

### 8.6 Section header
Anatomie : titre `h2` à gauche › annotation mono à droite (compteur ou précision, optionnelle).
`flex flex-wrap items-baseline justify-between gap-6 pb-6 mb-12 border-b border-fg` ; titre `text-h2` ; annotation `font-mono text-meta text-fg-secondary`.
- Non interactif : un seul état.
- MUST : l'`id` d'ancre est sur la `<section>` parente, avec `aria-labelledby` pointant vers le `h2`.
- MUST : le filet est `border-fg` (le plus contrasté du site). *Pourquoi : il marque le début d'une section pour l'œil qui défile vite.*
- MUST NOT : surtitre au-dessus du titre, numéro de section.

### 8.7 Footer
`flex flex-wrap items-center justify-between gap-6 py-8 border-t border-fg` dans le conteneur.
Contenu : « © {année} Kentin Even » (`text-small text-fg-secondary`) › liens GitHub, LinkedIn (variante externe), « Haut de page » (lien interne). Les liens suivent §8.2, tous états compris.
MUST NOT : répéter la navigation complète, ajouter un aplat ember. *Pourquoi : le bouton primaire de Contact est juste au-dessus.*

### 8.8 Curseur
Un disque `bg-accent rounded-full`, `position: fixed`, `pointer-events: none`, `z-(--z-cursor)`, `aria-hidden="true"`, déplacé par `transform: translate3d()` dans une boucle `requestAnimationFrame` avec interpolation `--cursor-lerp`.

| État | Condition | Rendu |
|---|---|---|
| repos | Par défaut | Diamètre `--size-cursor-rest` (12px) |
| survol | Sur `a[href]`, `button:not(:disabled)` | Diamètre `--size-cursor-hover` (48px), `bg-accent-hover` |
| libellé | Sur un ancêtre `[data-cursor]` | Diamètre `--size-cursor-label` (80px) + texte de l'attribut en `font-mono text-meta-sm text-on-accent` |
| masqué | Sur un bouton primaire ; pointeur hors fenêtre | Échelle 0 |
| pressé | `pointerdown` | `bg-accent-hover` |

- MUST : activer uniquement si `(hover: hover) and (pointer: fine)` **et** pas `prefers-reduced-motion: reduce`, et seulement après le premier `pointermove` de type `mouse`. Le curseur natif est masqué (`cursor: none`) seulement tant que le curseur custom est actif. *Pourquoi : au tactile et au clavier il n'y a pas de pointeur ; sans cette garde, l'utilisateur n'a plus aucun curseur.*
- MUST : changer la taille par `transform: scale` sur un élément de 80px, pas par `width`/`height`. *Pourquoi : éviter les recalculs de mise en page à chaque frame.*
- MUST : masquer le disque sur le bouton primaire. *Pourquoi : ember sur ember est invisible ; le bouton est déjà le point chaud.*
- MUST : libellé d'un mot, traduit (« Ouvrir » / « Open »). Le libellé est décoratif : l'information MUST exister aussi dans le lien.
- SHOULD : position initiale du curseur = centre du point du nom, s'il est visible. *Pourquoi : c'est le geste signature — le point du nom devient le curseur.*
- MUST NOT : traînée, `mix-blend-mode`, second anneau.

### 8.9 Nom animé (hero)
Structure : `<h1 aria-label="Kentin Even" class="text-display">` › deux lignes `<span aria-hidden="true" class="block overflow-hidden">` (« Kentin », « Even ») › une `<span class="inline-block">` par lettre › après la dernière lettre, le point : `<span>` `inline-block rounded-full bg-accent`, largeur et hauteur `0.16em`, marge gauche `0.04em`.

Séquence (une fois, au chargement) :
1. Chaque lettre part de `translateY(110%)` et `font-weight: 200`, arrive à `translateY(0)` et `font-weight: 800` ; durée `--duration-reveal`, `ease-out`, délai = index × `--duration-stagger`.
2. Le point passe de `scale(0)` à `scale(1)` ; durée `--duration-base`, délai = 10 × `--duration-stagger` + `--duration-slow`.

- MUST : `aria-label` sur le `h1`, lettres en `aria-hidden`. *Pourquoi : sans cela un lecteur d'écran épelle le nom.*
- MUST : animation en CSS (`@keyframes` + `animation-delay` par variable `--i`), rendue côté serveur. MUST NOT : dépendre de l'hydratation pour afficher le nom. *Pourquoi : le nom est le LCP.*
- MUST : ne pas rejouer au changement de langue ni au retour sur la page d'accueil dans la même session.
- MUST : seule occurrence de `text-display` et seul texte animé du site.

### Do / Don't (composants)
| Do | Don't |
|---|---|
| `<a class="…lien">Lire l'étude de cas</a>` | `<div onClick>` |
| Un lien étendu par carte | Carte entière dans un `<a>` contenant d'autres liens |
| États couverts par les classes ci-dessus | Inventer un état (`hover:shadow`, `hover:-translate-y-1`) |
| Tag en contour | Tag à fond coloré |
| Curseur custom gardé par media query | `cursor: none` global |

---

## 9. Layouts

Site bilingue : routes `/fr` et `/en` (accueil), `/fr/projets/$slug` et `/en/projects/$slug` (études de cas). Accueil = une page, sections dans cet ordre : Hero, Projets, Stack, Parcours, Contact, Footer. Ancres : `#projets`, `#stack`, `#parcours`, `#contact` (identiques dans les deux langues, pour préserver l'ancre au changement de langue).

### 9.1 Hero
```
┌ nav ───────────────────────────────────────────────┐
│ Kentin Even.        Projets Stack Parcours Contact  fr|en ◐ │
├────────────────────────────────────────────────────┤
│                                                    │
│ Kentin                                             │  text-display
│ Even.                                              │
│                                                    │
│ [chapô, col 1-5]        [bouton primaire] [secondaire, col 7-12] │
└────────────────────────────────────────────────────┘
```
- `min-h-svh flex flex-col justify-end pt-(--size-nav) pb-16`. Le nom est ancré en bas à gauche.
- Sous le nom (`mt-12`, grille 12) : chapô `text-lead` en `lg:col-span-5` — une phrase : métier + ce que tu rends possible. Actions en `lg:col-start-7 lg:col-span-6` : primaire « Voir les projets » (`#projets`), secondaire « Me contacter » (`#contact`).
- MUST : nom, chapô et bouton primaire visibles sans défilement à 1280×720 et à 390×844.
- MUST NOT : photo, illustration, statistiques, badge de disponibilité animé.

### 9.2 Projets
- Section header : « Projets » + annotation « {n} études de cas ».
- Liste verticale de 3 à 5 cartes (§8.4), ordre = pertinence pour la cible, pas chronologique.
- MUST : texte toujours à gauche, média toujours à droite (pas d'alternance). < `lg` : média au-dessus du texte.
- *Pourquoi : les titres restent sur un même axe vertical ; l'alternance oblige l'œil à zigzaguer.*

### 9.3 Stack
- Section header : « Stack ».
- `<dl>` : une ligne par domaine, `grid gap-2 py-6 border-t border-line lg:grid-cols-12 lg:gap-6`. `<dt>` `lg:col-span-3 font-mono text-meta text-fg-secondary` ; `<dd>` `lg:col-span-9 text-lead`, technologies séparées par des virgules.
- MUST : 4 à 6 lignes ; dans chaque ligne, les technologies maîtrisées d'abord. MUST NOT : barres de niveau, pourcentages, logos, nuage de tags. *Pourquoi : un niveau auto-attribué n'informe pas ; l'ordre et les études de cas font la preuve.*

### 9.4 Parcours
- Section header : « Parcours ».
- `<ol>` antéchronologique ; chaque `<li>` : même grille de ligne que la Stack. Période `lg:col-span-3 font-mono text-meta text-fg-secondary tabular-nums` (`<time>`) ; intitulé `text-h4` + organisation `text-body text-fg-secondary` en `lg:col-span-4` ; une phrase d'impact `text-body text-fg-secondary` en `lg:col-span-5`.
- MUST : une phrase par entrée, 160 caractères maximum. MUST NOT : ligne verticale de timeline, pastilles, logos d'entreprise. *Pourquoi : les dates alignées en colonne suffisent à dire « chronologie ».*

### 9.5 Contact
- Pas de section header : l'accroche `text-h1` en tient lieu (balise `h2`).
- Sous l'accroche (`mt-6`) : l'adresse e-mail en `text-h3`, lien `mailto:` (§8.2). Puis (`mt-8`) : bouton **primaire** « Copier l'e-mail », liens externes GitHub, LinkedIn, CV (PDF).
- MUST : l'adresse est affichée en texte. Après copie, le libellé du bouton devient « E-mail copié » pendant 2 s et un `aria-live="polite"` l'annonce ; en cas d'échec : « Copie impossible : sélectionnez l'adresse ».
- MUST NOT : formulaire. *Pourquoi : pas de backend à maintenir, pas d'états d'erreur ; un recruteur préfère son propre client mail.*

### 9.6 Page d'étude de cas
```
[← Tous les projets]                         (lien interne, sans icône de sortie)
Titre                                        text-h1, col 1-9
Chapô                                        text-lead, col 1-7
Rôle | Période | Stack | Contexte            dl 4 colonnes, border-t border-fg
[ cadre média aspect-video, col 1-12 ]  + légende « Représentation reconstituée… »
Contexte        | prose                      h2 text-h4 col 1-3 (sticky ≥ lg) | col 5-11
Problème        | prose
Solution        | prose + schémas
Résultats       | 2 à 4 faits chiffrés
[ Projet suivant : Titre ]                   text-h2, lien étendu, border-t border-fg
```
- MUST : sections dans cet ordre — Contexte, Problème, Solution, Résultats. *Pourquoi : c'est l'ordre dans lequel un lead dev évalue une décision technique.*
- Bloc méta : `<dl>` `grid grid-cols-2 gap-6 py-6 border-y border-fg lg:grid-cols-4` ; `<dt>` mono `text-meta text-fg-secondary`, `<dd>` `text-body`. La stack complète y figure en tags statiques.
- Prose : `max-w-reading`, paragraphes séparés par `mt-4`, sous-titres `text-h4`.
- Résultats : chaque fait = valeur `text-h2` + libellé `text-small text-fg-secondary`. MUST : uniquement des chiffres vrais et attribuables ; sinon une phrase qualitative en `text-lead`.
- Bloc de code MAY : `rounded-md bg-raised border border-line p-6 font-mono text-meta overflow-x-auto`.
- MUST : aucun bouton primaire sur cette page avant le pied ; l'unique aplat ember est le curseur.

### Do / Don't (layouts)
| Do | Don't |
|---|---|
| Sections séparées par l'espace (`py-24 lg:py-40`) et le filet du header | Fonds alternés entre sections |
| Même grille de ligne pour Stack et Parcours | Un composant de liste différent par section |
| Ancres identiques FR/EN | Ancres traduites |

---

## 10. Accessibilité (transversal)
- MUST : WCAG 2.2 AA. Navigation complète au clavier, ordre de tabulation = ordre visuel.
- MUST : `<html lang>` = langue active ; `hreflang` alternates dans le `<head>`.
- MUST : landmarks `header`, `nav`, `main`, `footer` ; une `<section aria-labelledby>` par section.
- MUST : zoom 200 % sans perte de contenu ; aucune taille de texte en `px`.
- MUST : aucune information portée par la couleur seule, par le survol seul ou par le curseur custom seul.

---

## 11. Outils utilisés
| Outil | Pourquoi |
|---|---|
| Skill `frontend-design` | Cadre de direction artistique : ancrer les choix dans le sujet, écarter les tics de gabarit (capitales espacées, numérotation gratuite, flèches décoratives, fondu au scroll) |
| Script Python `build.py` | Source unique des valeurs : génère `tokens.json`, `theme.css` et les variables du styleguide ; calcule les ratios WCAG et échoue sous le seuil |
| Chrome headless (Playwright) | Rendu du styleguide en light, dark et mobile 390px ; contrôle des erreurs JS et du débordement horizontal |
| Documentation Tailwind / TanStack Start | Confirmer que la configuration se fait en CSS (`@theme`, Tailwind v4) |

Non vérifié automatiquement : le rendu réel de Bricolage Grotesque en `text-display` sur tes appareils (à contrôler à la première intégration), et la conformité de l'implémentation finale (voir checklist).

---

## 12. Checklist de conformité

À exécuter par l'agent après implémentation. Chaque ligne est vérifiable par recherche dans le code ou par test.

**Tokens**
- [ ] `rg -n "#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(|oklch\(" src --glob '!**/theme.css'` ne renvoie rien (hors SVG d'icônes tiers).
- [ ] `rg -n "\[[^\]]*(px|rem|em|%|#)[^\]]*\]" src --glob '*.tsx'` ne renvoie aucune valeur arbitraire Tailwind.
- [ ] `rg -n "\bdark:" src` ne renvoie rien.
- [ ] `rg -n "shadow-|backdrop-blur|bg-gradient|bg-linear|uppercase|italic|text-center|opacity-(?!0\b|100\b)" src` ne renvoie rien (regex PCRE : `rg -P`).
- [ ] Aucun utilitaire d'espacement hors de {0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 16, 24, 32, 40}.
- [ ] Aucun `z-<nombre>` ; uniquement `z-(--z-*)`.
- [ ] `theme.css` est importé tel quel, non modifié à la main.

**Couleur et thème**
- [ ] Sans `data-theme`, la page suit `prefers-color-scheme` ; avec `data-theme="light|dark"`, elle l'ignore.
- [ ] Aucun flash de thème au chargement (script inline dans `<head>`).
- [ ] Au plus un élément `bg-accent` (hors curseur et point du nom) visible dans tout viewport de 1280×720 et 390×844.
- [ ] `bg-raised` n'apparaît que sur des cadres média et des blocs de code.
- [ ] Audit axe-core (ou Lighthouse accessibilité) : 0 erreur de contraste en light et en dark.

**Typographie**
- [ ] Seules deux familles chargées ; fichiers auto-hébergés ; `woff2` de Bricolage Grotesque préchargé.
- [ ] `text-display` apparaît exactement une fois dans le code.
- [ ] Un seul `<h1>` par route ; pas de saut de niveau de titre.
- [ ] Tout élément `text-meta` ou `text-meta-sm` porte `font-mono`.
- [ ] Aucun `leading-*` ni `tracking-*` dans les composants.

**Motion**
- [ ] Avec `prefers-reduced-motion: reduce` : nom affiché immédiatement en graisse 800, pas de curseur custom, curseur natif visible, pas de zoom média.
- [ ] Aucun `IntersectionObserver` ne modifie l'opacité ou la position d'un contenu.
- [ ] Toute `transition`/`animation` utilise `duration-(--duration-*)` et `ease-out` ou `ease-in-out`.
- [ ] Le nom ne se rejoue pas au changement de langue.

**Composants**
- [ ] Bouton, lien, lien de nav, tag filtrable, carte projet : les cinq états sont implémentés et correspondent à `styleguide.html`.
- [ ] Chaque carte projet contient exactement un `<a>` ; l'anneau de focus entoure la carte entière.
- [ ] Le curseur custom n'est monté que si `(hover: hover) and (pointer: fine)` et sans mouvement réduit ; `cursor: none` n'est jamais appliqué en dehors de cette condition.
- [ ] Le curseur est masqué au survol du bouton primaire et affiche le libellé de `data-cursor`.
- [ ] `ArrowUpRight` n'apparaît que sur des liens `target="_blank"`.
- [ ] Aucun texte de bouton ou de lien ne se termine par une flèche typographique.

**Layout et contenu**
- [ ] Ordre des sections de l'accueil : Hero, Projets, Stack, Parcours, Contact, Footer.
- [ ] À 1280×720 et 390×844, le nom, le chapô et le bouton primaire du hero sont visibles sans défilement.
- [ ] Aucun défilement horizontal entre 320px et 1920px.
- [ ] Cartes projet : texte à gauche, média à droite à partir de `lg`, sans alternance ; 3 tags maximum.
- [ ] Chaque étude de cas suit Contexte, Problème, Solution, Résultats et porte la légende « Représentation reconstituée, données fictives ».
- [ ] Aucun nom d'équipement, adresse IP ou capture d'un système interne réel.
- [ ] Contact : adresse affichée en texte, bouton de copie avec retour `aria-live`, aucun formulaire.

**Bilingue et accessibilité**
- [ ] Chaque route existe en `/fr` et `/en` ; `<html lang>` et `hreflang` corrects ; le changement de langue conserve l'ancre.
- [ ] Aucun libellé tronqué en FR ni en EN à 320px.
- [ ] Lien d'évitement présent et premier dans l'ordre de tabulation.
- [ ] Parcours complet au clavier, menu mobile compris (focus piégé, Échap ferme).
- [ ] `aria-label="Kentin Even"` sur le `h1` du hero ; lettres en `aria-hidden`.
