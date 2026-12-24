# Portfolio

Site portfolio construit avec [TanStack Start](https://tanstack.com/start), Tailwind CSS, shadcn/ui, Drizzle (PostgreSQL) et Better Auth.

## Démarrage

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `pnpm dev` | serveur de développement |
| `pnpm build` | build de production (serveur Nitro dans `.output/`) |
| `pnpm check` | lint + format (Biome) |
| `pnpm test` | tests unitaires, composants, intégration et e2e |
| `pnpm db:push` / `db:migrate` | schéma Drizzle (`src/db/schema.ts`) |

Les tests d'intégration et e2e nécessitent `DATABASE_URL`.

## Better Auth

Générer `BETTER_AUTH_SECRET` dans `.env.local` :

```bash
pnpm dlx @better-auth/cli secret
```

## Déploiement

Chaque push sur `main` (merge de PR compris) lance la CI ; si tout passe, le job `deploy` se connecte au VPS en SSH, qui récupère `main`, reconstruit l'image et relance les conteneurs. Si le build échoue, l'ancienne version reste en ligne.

### Installation du VPS (une seule fois)

Prérequis : Docker avec Compose, git, nginx, et un utilisateur membre du groupe `docker`.

1. Sur le VPS, cloner le dépôt et créer `.env` :

   ```bash
   git clone https://github.com/Kentin-Even/portfolio.git ~/portfolio
   cd ~/portfolio
   cp .env.example .env && chmod 600 .env
   ```

   Renseigner `BETTER_AUTH_URL` (URL publique en https), `BETTER_AUTH_SECRET`, `POSTGRES_*` (mot de passe sans caractère spécial : `openssl rand -hex 24`), et des `APP_PORT` / `DB_PORT` libres.

2. En local, créer une clé dédiée sans phrase secrète : `ssh-keygen -t ed25519 -N "" -C portfolio-deploy -f ~/.ssh/portfolio_deploy`

3. Sur le VPS, ajouter la clé publique à `~/.ssh/authorized_keys`, sur une seule ligne. Le préfixe la limite au déploiement :

   ```
   restrict,command="cd ~/portfolio && git pull --ff-only && docker compose up -d --build --wait && docker image prune -f" ssh-ed25519 AAAA... portfolio-deploy
   ```

4. En local, enregistrer les secrets GitHub :

   ```bash
   gh secret set VPS_SSH_KEY < ~/.ssh/portfolio_deploy
   ssh-keygen -F <ip> | gh secret set VPS_KNOWN_HOSTS
   gh secret set VPS_USER --body <utilisateur>
   gh secret set VPS_HOST --body <ip>
   ```

5. Dans nginx, faire pointer le domaine vers `http://127.0.0.1:<APP_PORT>`.
