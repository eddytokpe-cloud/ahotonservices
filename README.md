# AHOTON SERVICES — site vitrine et assistant de demande

Site français, mobile d’abord, pour **AHOTON SERVICES** (entreprise individuelle à Gbodjè, Abomey-Calavi, Bénin). Il présente six pôles d’activité, un assistant guidé en cinq questions qui prépare un message WhatsApp, et un espace d’administration protégé pour suivre les demandes.

Direction artistique : **« Le Fil AHOTON »** — fond papier clair, navy `#003C70`, orange `#F96400`, titres Anton, texte Instrument Sans, repères IBM Plex Mono. Les polices sont auto-hébergées avec Fontsource ; aucune requête Google Fonts n’est effectuée. L’assistant n’utilise **aucune intelligence artificielle** ni modèle de langage : il suit un parcours fixe.

## Stack

- TanStack Start / TanStack Router (React 19, TypeScript strict, Vite)
- Tailwind CSS v4 et composants Radix UI
- Motion pour les animations, avec respect de `prefers-reduced-motion`
- Zod pour la validation côté client et côté serveur
- Supabase (Postgres, Auth, RLS) pour les demandes et l’administration
- Vitest, Testing Library et jsdom pour les tests
- Déploiement prévu sur Vercel (Nitro)

## Démarrage

Prérequis : Node.js 20 ou plus récent (testé avec Node 26) et npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Le site est disponible sur `http://localhost:3000`. Sans variables Supabase, le site et l’assistant fonctionnent : WhatsApp s’ouvre normalement, mais les demandes ne sont pas enregistrées (`stored: false`).

### Variables d’environnement

| Variable | Portée | Rôle |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Navigateur | URL du projet Supabase, utilisée par l’espace `/admin` |
| `VITE_SUPABASE_ANON_KEY` | Navigateur | Clé publique « anon » pour l’authentification admin et les lectures filtrées par RLS |
| `VITE_SITE_URL` | Navigateur | URL canonique du site, sans slash final. Utilisée pour `canonical`, Open Graph, sitemap et robots |
| `SUPABASE_URL` | Serveur uniquement | Même URL Supabase, utilisée par la server function d’enregistrement |
| `SUPABASE_SERVICE_ROLE_KEY` | Serveur uniquement | Clé `service_role`, utilisée uniquement côté serveur pour insérer une demande |

Règles impératives :

- ne jamais préfixer `SUPABASE_SERVICE_ROLE_KEY` par `VITE_` et ne jamais la faire apparaître dans un composant client ;
- ne jamais commiter `.env` ;
- si `VITE_SITE_URL` est absente, le site retombe sur `https://ahotonservices-26.vercel.app`. **Remplacez cette URL de repli par le domaine réel** dès qu’il est connu (`VITE_SITE_URL` en production).

## Configuration Supabase

1. Créez un projet Supabase.
2. Dans **SQL Editor**, exécutez les migrations dans l’ordre :
   - `supabase/migrations/0001_leads.sql` : table `public.leads`, contraintes, index et trigger `updated_at` ;
   - `supabase/migrations/0002_rls_admin.sql` : table `public.admin_users`, fonction `public.is_admin(uid)`, activation de la RLS, privilèges et policies.
3. Dans **Authentication > Providers**, activez l’authentification e-mail / mot de passe et **désactivez l’inscription publique** (« Allow new users to sign up »).
4. Dans **Authentication > Users**, créez le compte administrateur (e-mail et mot de passe, e-mail confirmé). Copiez son UUID.
5. Autorisez ce compte :

```sql
insert into public.admin_users (user_id)
values ('00000000-0000-0000-0000-000000000000');
```

Remplacez l’UUID par celui du compte. Pour révoquer un accès :

```sql
delete from public.admin_users
where user_id = '00000000-0000-0000-0000-000000000000';
```

La clé `service_role` se configure dans l’environnement d’hébergement (Vercel) et, si besoin, dans le `.env` local. Elle n’est jamais exposée au navigateur.

### Modèle de sécurité

- `public.leads` et `public.admin_users` ont la RLS activée.
- `anon` et `authenticated` n’ont aucun droit par défaut sur les tables ; les droits sont accordés explicitement.
- Un utilisateur authentifié ne peut lire que sa propre ligne dans `admin_users` et vérifier ainsi son statut.
- Seuls les administrateurs présents dans `admin_users` peuvent lire les demandes et mettre à jour leur `status` (policies `leads_select_admin` et `leads_update_admin`).
- Aucune policy d’insertion ou de suppression n’existe pour `anon` ou `authenticated` : l’insertion passe par `service_role` dans la server function `saveLead` (`src/server/leads.ts`).
- `is_admin` est en `security definer` avec `search_path = public`.
- L’inscription publique Supabase doit rester désactivée.

### Anti-spam de l’assistant

L’envoi passe par la server function `saveLead`, qui applique :

- un champ piège `website` (invisible et non focusable pour les humains) ;
- un délai minimal de `1200 ms` entre l’ouverture de l’assistant et l’envoi (`startedAt`) ;
- une limite de `6` envois par adresse IP sur `10 minutes`, conservée en mémoire.

La limite mémoire est propre à chaque instance serveur et se réinitialise au redémarrage ou au froid serverless. Elle constitue une gêne simple, pas une protection distribuée absolue ; pour un trafic important, ajoutez une limitation persistante (par exemple via un service dédié ou une table Supabase). Le honeypot et le délai sont également des obstacles légers, contournables par un bot ciblé. En cas de rejet, WhatsApp s’ouvre quand même et la réponse renvoyée au client reste `{ ok: true }` avec `stored: false`.

## Espace d’administration

- URL : `/admin` (non liée depuis le site public).
- Accès : compte Supabase Auth présent dans `public.admin_users`.
- La page est en `noindex, nofollow` (balise et en-tête `X-Robots-Tag` dans `vercel.json`) et `Disallow: /admin` dans `robots.txt`.
- Fonctions : filtres statut / pôle, liste responsive (tableau desktop, cartes mobile), détail d’une demande, lien WhatsApp et téléphone, changement de statut (`nouveau`, `contacte`, `qualifie`, `clos`), actualisation, déconnexion.
- Aucune notification automatique n’est envoyée au visiteur lors d’un changement de statut.
- Le tableau de bord ne charge jamais de données avant la vérification `isAdmin` ; un compte authentifié non autorisé est déconnecté.

## Assistant guidé

Parcours en cinq questions : service, besoin, lieu, délai, prénom et numéro WhatsApp, puis récapitulatif avec consentement. Le numéro est normalisé au format international (`+` suivi de 8 à 15 chiffres) et les données publiques sont validées par `publicLeadSchema` (`strictObject`, donc toute clé supplémentaire est refusée).

Au clic sur « Continuer sur WhatsApp » :

1. WhatsApp s’ouvre immédiatement avec le message prérempli (`window.open`, sans attendre le réseau) ;
2. l’enregistrement Supabase est tenté en parallèle, une seule fois par demande ;
3. le message n’est réellement envoyé que lorsque la personne appuie sur « Envoyer » dans WhatsApp.

Le message et le consentement sont aussi copiables depuis le récapitulatif ou l’écran de confirmation. En cas d’échec Supabase, l’utilisateur peut toujours envoyer son message WhatsApp.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite sur le port 3000 |
| `npm run build` | Build de production Nitro et régénération de `src/routeTree.gen.ts` |
| `npm run preview` | Prévisualisation du build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Tests Vitest en mode `run` |
| `npm run og` | Régénère `public/og-image.png` (1200 × 630) avec Chrome ou Edge headless |

### Tests

`vitest.config.ts` utilise jsdom et charge `src/test/setup.ts` (jest-dom, mocks `matchMedia`, `ResizeObserver`, `IntersectionObserver`, `scrollTo`, `animate` et capture de pointeur). Les tests couvrent :

- `src/lib/leads.test.ts` : schémas stricts, normalisation des téléphones, message et URL WhatsApp, valeurs serveur imposées ;
- `src/lib/leads.server.test.ts` : honeypot, délai minimal, limite mémoire, insertion et tolérance aux pannes ;
- `src/lib/site.test.ts` : coordonnées, mentions, 20 activités RCCM, 6 pôles, FAQ et garde-fous éditoriaux ;
- `src/lib/seo.test.ts` : canonique, Open Graph, Twitter, JSON-LD sans prix ni avis, échappement `<` ;
- `src/lib/admin.test.ts` : vérification administrateur, filtres, changement de statut et erreurs ;
- `src/test/migrations.test.ts` : contraintes SQL, RLS, policies et privilèges ;
- `src/components/assistant/AssistantProvider.test.tsx` : parcours complet, consentement, WhatsApp, enregistrement unique, copie, retour arrière et focus.

Les tests n’ont besoin d’aucun projet Supabase réel : les appels sont simulés.

### Image Open Graph

`npm run og` lance Chrome ou Edge en mode headless pour produire `public/og-image.png` (1200 × 630). Le script `scripts/generate-og.mjs` recherche le navigateur automatiquement (Chrome ou Edge sur Windows, macOS ou Linux) ; vous pouvez forcer son chemin avec la variable `CHROME_PATH`. Les polices et le logo sont intégrés dans le HTML généré, donc le rendu est hors ligne. Relancez la commande après toute modification du slogan, du logo ou de l’ordre des pôles.

## Déploiement sur Vercel

1. Importez le dépôt dans Vercel ; le framework TanStack Start est détecté (`vercel.json`).
2. Ajoutez les variables d’environnement de production : `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
3. Déployez. Vercel exécute `npm run build` et sert la sortie Nitro.
4. Vérifiez après mise en ligne : `/`, `/mentions-legales`, `/confidentialite`, `/sitemap.xml`, `/robots.txt`, `/og-image.png`, `/admin`, ainsi que les en-têtes de sécurité et `X-Robots-Tag` sur `/admin`.
5. Remplacez l’URL de repli `https://ahotonservices-26.vercel.app` par le domaine définitif dans `src/lib/site.ts` si le domaine change, ou assurez-vous que `VITE_SITE_URL` est bien définie.

Pour le développement local avec Supabase CLI, les deux fichiers de `supabase/migrations/` peuvent aussi être appliqués avec votre outil habituel ; ils sont écrits en SQL standard, sans dépendance à une extension autre que `pgcrypto`/`gen_random_uuid()` (fourni par Supabase).

## Structure utile

- `src/routes/__root.tsx` : document HTML, polices, favicon, CSS global.
- `src/routes/_site.tsx` : en-tête, assistant, pied de page ; `_site.index.tsx`, `_site.mentions-legales.tsx`, `_site.confidentialite.tsx`.
- `src/routes/admin.tsx` : page d’administration.
- `src/routes/sitemap[.]xml.ts`, `robots[.]txt.ts` : routes serveur SEO.
- `src/components/site/` : sections de la page d’accueil et pages légales.
- `src/components/illustrations.tsx` : illustrations SVG originales et motifs.
- `src/components/assistant/AssistantProvider.tsx` : état et interface de l’assistant.
- `src/components/admin/AdminApp.tsx` : écrans et logique de l’administration.
- `src/lib/site.ts` : identité, contacts, pôles, FAQ, mentions.
- `src/lib/leads.ts` et `leads.server.ts` : validation, message WhatsApp, anti-spam et insertion.
- `src/lib/seo.ts` : balises `<head>` et JSON-LD.
- `src/lib/admin.ts` : API admin et formatage.
- `src/server/leads.ts` : server function `saveLead`.
- `supabase/migrations/` : schéma et sécurité Supabase.
- `public/` : logo, favicon et image OG.
- `scripts/generate-og.mjs` : génération de l’image de partage.
- `design-system/ahoton-services/MASTER.md` : résultat auto-généré par des skills de design, **contraire au brief** (Liquid Glass, Amatic SC, autre palette). Il est conservé comme trace mais n’est pas appliqué : la référence est la direction « Le Fil AHOTON » décrite ci-dessus.

## Points à vérifier avant mise en production

- **Orthographe du gérant** : les sources fournies comportent `ABGESSI` dans l’extrait et `AGBESSI` dans l’adresse e-mail. Le site publie `Oscar AGBESSI` ; faites confirmer l’orthographe exacte du RCCM et harmonisez `src/lib/site.ts` et les pages légales si nécessaire.
- **Données non publiées** : aucun horaire, IFU, réseau social, date de naissance ou domicile personnel n’est inventé. Si vous ajoutez ces informations, mettez à jour les mentions légales, la politique de confidentialité et, le cas échéant, le JSON-LD.
- **Adresse de l’établissement** : `Ilôt Carré sans borne, Parcelle Carré sans borne, Maison KOHOVI KOHOVI SEGO, Gbodjè, Abomey-Calavi, Bénin`, telle que fournie.
- **Mentions et confidentialité** : les pages décrivent Vercel, Supabase, Meta/WhatsApp et les transferts hors du Bénin. Faites-les relire au regard de l’activité réelle et de la réglementation applicable avant lancement.
- **URL canonique** : renseignez `VITE_SITE_URL` avec le domaine définitif ; l’URL Vercel par défaut n’est qu’un repli.
- **Supabase** : appliquez les deux migrations, désactivez l’inscription publique et créez au moins un compte dans `admin_users` avant d’ouvrir l’administration.
- **Qualité** : relancez `npm run typecheck`, `npm test`, `npm run build` et une vérification visuelle desktop/mobile après toute modification.
