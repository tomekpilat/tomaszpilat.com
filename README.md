# Tomasz Piłat — Engineering Notes

A minimal, static Astro blog. The accepted visual concept is carried over from
the design prototype: local Space Grotesk and DM Sans fonts, teal underline,
portrait next to the name, accessible typing animation, narrow reading column,
and responsive typography. No React, Tailwind, MDX, database or server.

## Local development

Use Node.js 24 (see `.nvmrc`) and npm:

```sh
nvm use
npm ci
npm run dev
npm run check
npm run build
npm test
npm run preview
```

## Write and publish

Create a Markdown file under `src/content/blog/`:

```markdown
---
title: "My next article"
description: "A one-sentence summary."
category: "Architecture"
date: 2027-01-05
draft: true
---

Start writing here.

## A section

The article content goes here.
```

The filename becomes the slug. Drafts are visible in local development, but
excluded from production pages, RSS and sitemap. Never put confidential
material in this public repository, even when marked as a draft.
Set `draft: false` when ready, open a pull request, review the build and merge.
The table of contents, reading time, article metadata, RSS and sitemap are
generated automatically. Code fences are syntax highlighted at build time.
The initial article uses the approved static HTML diagram (no client-side
diagram library); the original Mermaid source is in `docs/ai-factory-flow.mmd`.

## GitHub Pages setup (one time)

1. In [Settings → Pages](https://github.com/tomekpilat/tomaszpilat.com/settings/pages),
   choose **GitHub Actions** as the source.
2. Review/merge the redesign PR. The workflow checks types, builds the site and
   runs smoke tests. It publishes only on main, not on PRs.
3. Verify the initial site at the GitHub URL shown in the workflow. The workflow
   reads the Pages origin and base path, so assets and links work both on the
   repository path and the custom domain. The temporary GitHub URL is noindex.
4. Verify domain ownership in [account Pages settings](https://github.com/settings/pages)
   with the generated TXT record at the authoritative DNS provider.
5. Add `tomaszpilat.com` under repository Settings → Pages → Custom domain.
   Coordinate the DNS cutover: keep the old Vercel deployment available until
   the Pages build is confirmed. If Vercel manages DNS, detach the website
   domain from the old Vercel *project* only if needed to remove conflicting
   automatic records, not from the Vercel account. Replace conflicting web A,
   AAAA and CNAME records, without changing mail or verification records.
   Add at the root four A records: 185.199.108.153, 185.199.109.153,
   185.199.110.153, 185.199.111.153. If using IPv6 use the four official
   GitHub Pages AAAA records; add www CNAME to tomekpilat.github.io.
   See [GitHub domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
6. Enable **Enforce HTTPS** when available and rerun the workflow to build with
   the final Pages origin/base path. Verify both domain variants and article links.

The site's hosting and DNS are not configured by this repository. No CNAME file
is necessary when using a custom GitHub Actions Pages workflow.

## Web Analytics (optional, free)

At Cloudflare Web Analytics, add a site for tomaszpilat.com and select manual
JavaScript installation. Copy the public token from the generated snippet.
Add a repository variable (not a secret) named
`PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN` at
[Settings → Actions variables](https://github.com/tomekpilat/tomaszpilat.com/settings/variables/actions).
Run the workflow again. The beacon is included only in production builds for
tomaszpilat.com when a token exists. Verify a visit in the Analytics dashboard.
No Cloudflare DNS migration is needed. Consider applicable privacy requirements
before enabling the beacon.

## Search Console

Create a Domain property for tomaszpilat.com, verify it via the Google-generated
DNS TXT record, then submit `https://tomaszpilat.com/sitemap-index.xml`.
The production RSS feed is `https://tomaszpilat.com/rss.xml`.

Font licenses are included in `src/assets/fonts/`. The portrait comes from
the approved blog concept. The two sample articles remain drafts by design.
