# lucas-reis.com

Static portfolio and blog for Lucas Reis, built with Next.js, React, and JavaScript.

The bilingual public site is exported as static HTML and served through CloudFront and S3. The independent Keystatic editor in `apps/cms` stores posts and media in GitHub. Public pages remain available when the editor is offline.

## Requirements

- Node.js 24
- pnpm 11

## Local development

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`.

In a second terminal, run `NEXT_PUBLIC_CMS_EDITOR_V2=1 pnpm dev:cms` for the editorial service at `http://127.0.0.1:3001`. It binds to loopback for local development. Build it separately with `pnpm build:cms`, then run `pnpm start:cms`. The production container uses its own internal port; it must not expose a host port on the Pi.

Open `/keystatic` on the CMS server. Development uses local files by default, so saves modify this checkout. Production always uses GitHub storage and requires a configured GitHub App; `.env.example` lists its variables, not working credentials. Never expose the development server through the Tunnel. Browser tests use a separate temporary content directory and port 3002.

## Workspace

- `app/`, `components/`, `public/`: existing public site, built into `out/`.
- `apps/cms/`: Keystatic server and saved-revision previews (separate build).
- `packages/blog-content/`: shared editorial validation, publication selection and media manifest.
- `packages/blog-ui/`: server-rendered Markdown and article presentation, shared by site and preview.
- `content/posts/`: YAML article records with raw Markdown strings.
- `content/media/`: original editorial uploads, outside the public directory.

The CMS does not edit the portfolio. The Overleaf services and the old portfolio repository are separate deployments.

## Quality checks

```bash
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
pnpm test:a11y
pnpm audit:bundle
pnpm lighthouse
pnpm test:cms:update
pnpm test:cms:compose
```

Run the complete release suite with:

```bash
pnpm test:all
```

`pnpm build` writes the deployable static site to `out/`. Preview the exact exported artifact with:

```bash
pnpm preview
```

The preview is available at `http://127.0.0.1:4173`.

## Editing portfolio content

Edit [`data/profile.js`](data/profile.js) to revise the public profile:

- `site` controls the site identity and canonical origin.
- `profile` controls the hero, about copy, location, objective, photo, email, and social links. No telephone is published.
- `experience` controls the five Work entries.
- `education` controls Academic Background.
- `credentials` controls certifications and learning paths.
- `terminalSteps` controls the decorative security transcript. Keep every network target under the reserved `.test` domain so examples cannot target a real system.

The UI reads these records directly; do not duplicate resume content in page components. Run `pnpm test` after an edit to validate required fields, normalized links, dates, and safe terminal targets.

## Adding a blog post

Follow the [Portuguese-first editor guide](docs/blog-editor-v2.md). Publish each language independently by approving the version, setting the article to Published and saving. The first qualifying commit determines the publication date for that language. Drafts are visible in the public Git repository. The English home page features the latest public English article and links to the Portuguese archive.

The public article template adds section links, image enlargement and a localized contact signature. Edit the contact details in `data/profile.js`. Keep these elements out of individual Markdown posts.

## Production delivery

The [release workflow](.github/workflows/release.yml) runs on pushes to main and manual dispatch. It checks the public fingerprint and skips deployment for draft-only changes. There is no scheduled publication. Public changes go through the build, validation and static deployment pipeline. See the [CMS operations guide](docs/cms-operations.md) for the independent editorial deployment.

## Static routes

- `/` for the portfolio, English writing preview and contact
- `/blog/` and `/pt/blog/` for localized indexes with search
- `/blog/<slug>/` and `/pt/blog/<slug>/` for published versions
- `/share/` for generated social preview images

The build also generates the sitemap, robots file and search indexes.
