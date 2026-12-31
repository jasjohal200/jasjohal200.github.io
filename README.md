# jasjohal200.github.io

Portfolio website for **Jasmeet Johal**: application support, cloud
support, IT operations, and junior DevOps.

Live site: https://jasjohal200.github.io/

- GitHub: [github.com/jasjohal200](https://github.com/jasjohal200)
- Email: jasjohal2746@gmail.com

## Design

A calm corner for busy systems. Cream paper background, ink text, and
peach, lilac, mint, and butter project colours, with DM Sans for text
and IBM Plex Mono for labels. The hero has a CSS illustrated support
desk neighbourhood built with Three.js: drag to spin it, tap a house
to explore that project, with rotate and reset controls, dark mode
lighting, and a CSS illustration fallback if WebGL is unavailable.
Four featured project stops update an exploring panel, and a pause
animation control stops the motion. No build step and no external
images. The page still reads well with JavaScript off.

| File | Purpose |
| --- | --- |
| `index.html` | Hero, featured stops, all 8 projects, incident flow, skills, about, contact |
| `styles.css` | Responsive light and dark styling, reduced motion support |
| `script.js` | Featured stops dock, dark mode, pause animation, footer year |
| `scene.js` | Three.js interactive neighbourhood, drag and tap houses |
| `404.html` | Friendly page not found |
| `favicon.svg` | Site icon |
| `social-preview.svg` | Social sharing preview |
| `robots.txt`, `sitemap.xml`, `.nojekyll` | Search and GitHub Pages setup |

## Projects featured

1. `app-support-incident-platform` (original build)
2. `deployment-monitoring-platform` (original build)
3. `helpdesk-ticketing-api`
4. `cloudops-incident-tracker-aws`
5. `banking-release-platform-eks`
6. `linux-server-hardening-ansible`
7. `helpdesk-cloud-infrastructure` (Google Cloud and GKE, Terraform)
8. `aws-ebs-audit-toolkit`

Two projects are original builds for this portfolio. The other six
list Jas Johal (@jasjohal200) and Mahmoud Hachem (@mhachem110) as
project contributors, with original repositories under mhachem110,
credited in each repository and on the site.

## Running locally

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publishing

This repository is `jasjohal200/jasjohal200.github.io`, served by
GitHub Pages from the `main` branch root at
https://jasjohal200.github.io/
