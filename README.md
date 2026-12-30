# lucas-reis.com [![Publish site](https://github.com/lucasr-o/portfolio-blog/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/lucasr-o/portfolio-blog/actions/workflows/release.yml)

Personal portfolio and bilingual blog by Lucas Reis, Application Security Engineer.

[Live site](https://lucas-reis.com/) · [Blog (EN)](https://lucas-reis.com/blog/) · [Blog (PT)](https://lucas-reis.com/pt/blog/)

[![Desktop portfolio in light mode and mobile blog in dark mode](docs/assets/portfolio-preview.webp)](https://lucas-reis.com/)

*The mobile screenshot previews dark mode from the development build.*

## Architecture

CloudFront serves the static Next.js export from Amazon S3. The site stays online when the Keystatic editor is offline.

![Keystatic commits posts to GitHub. GitHub Actions verifies the build and uploads it to S3. CloudFront serves the files to readers.](docs/assets/architecture.svg)

- **English and Portuguese** versions share a slug but have separate approvals and publication dates.
- The [release workflow](.github/workflows/release.yml) skips deployment for **draft-only pushes** to `main`.
- GitHub Actions deploys the **verified build** using temporary AWS credentials via OIDC.

## Getting started

Use **Node.js 24** and **pnpm 11**.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Run `pnpm build && pnpm preview` to preview the static export (`out/`) at [127.0.0.1:4173](http://127.0.0.1:4173).

## Editing content

Update the **portfolio** in [`data/profile.js`](data/profile.js). Keep terminal examples on `.test` domains and run `pnpm test` after edits.

For the **blog**, start the editor in a second terminal.

```bash
NEXT_PUBLIC_CMS_EDITOR_V2=1 pnpm dev:cms
```

Open [Keystatic](http://127.0.0.1:3001/keystatic). Local saves update your checkout by default. In production, approve each language you want to publish, set the article to **Published** and save. See the [editor guide](docs/blog-editor-v2.md).

> **Drafts committed to this repository are public**, even when they’re hidden from the website.

## Project structure

| Workspace | Purpose |
| --- | --- |
| [Site](app/) and [UI](components/) | Next.js, React, JavaScript and CSS Modules |
| [CMS](apps/cms/) | Keystatic editor and saved previews |
| [Blog data](packages/blog-content/) | Validation, publishing rules and media selection |
| [Blog UI](packages/blog-ui/) | Markdown rendering shared by the site and editor |
| [Content](content/) | YAML posts with Markdown bodies and original media |

<details>
<summary>Static routes and theme preview</summary>

| Route | Content |
| --- | --- |
| `/` | Portfolio and latest English post |
| `/blog/`, `/pt/blog/` | Searchable archives |
| `/blog/<slug>/`, `/pt/blog/<slug>/` | Published articles |
| `/share/` | Social preview images |

Light mode is the default regardless of system settings. The header switch stores `light` or `dark` under `lucas-reis.theme` in local storage for both languages. If storage is blocked, the choice lasts for the current page. Without JavaScript, the site stays light and hides the switch.

</details>

## Quality checks

Run `pnpm test:all` for linting, unit tests, the static build, bundle checks and Playwright tests in Google Chrome. The [CI workflow](.github/workflows/checks.yml) also checks publishing, the CMS and Lighthouse scores.

<details>
<summary>Individual checks and CMS commands</summary>

| Task | Commands |
| --- | --- |
| Lint and unit tests | `pnpm lint`, `pnpm test` |
| Browser and accessibility tests | `pnpm test:e2e`, `pnpm test:a11y` |
| Performance | `pnpm audit:bundle`, `pnpm lighthouse` |
| CMS checks | `pnpm test:cms:update`, `pnpm test:cms:compose` |
| CMS production build | `pnpm build:cms`, `pnpm start:cms` |

The production editor requires a GitHub App. See the [example configuration](apps/cms/.env.example) and [CMS operations guide](docs/cms-operations.md).

</details>
