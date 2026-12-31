# jasjohal200.github.io

Portfolio website for **Jas Johal** - application support, cloud
support, and junior DevOps.

- GitHub: [github.com/jasjohal200](https://github.com/jasjohal200)
- Email: jasjohal2746@gmail.com

## About this site

A static site with no build step and no external dependencies. It works
from `file://` for local review and on GitHub Pages once published.

| File | Purpose |
| --- | --- |
| `index.html` | Page content: about, target roles, projects, skills, contact |
| `styles.css` | Responsive styling, system fonts, no CDN assets |
| `script.js` | Mobile navigation toggle and footer year (progressive enhancement) |

## Projects featured

Featured (pinned): `app-support-incident-platform`,
`deployment-monitoring-platform`, `helpdesk-ticketing-api`,
`cloudops-incident-tracker-aws`, `banking-release-platform-eks`,
`linux-server-hardening-ansible`.

Also listed: `helpdesk-cloud-infrastructure`, `aws-ebs-audit-toolkit`.

Two projects are original builds for this portfolio. The adapted projects
list Jas Johal (@jasjohal200) and Mahmoud Hachem (@mhachem110) as project
contributors, with original repositories under mhachem110, credited in
each repository and on the site.

## Running locally

Open `index.html` in a browser, or serve the folder with any static file
server, for example:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publishing

Push this repository to `jasjohal200/jasjohal200.github.io` and enable
GitHub Pages from the default branch root. The site will be available at
https://jasjohal200.github.io.
