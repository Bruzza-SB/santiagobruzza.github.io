# Santiago Bruzza · Portfolio

A one-page portfolio built to be shown live in a 20-minute interview walkthrough: who I am, three featured projects, and the rest one click away. Each project opens as a full-screen Context → Action → Result view with a logo-based architecture diagram and a demo when one exists.

Live: https://bruzza-sb.github.io/santiagobruzza.github.io/index.html

- Plain HTML, CSS and JavaScript. No build step and no dependencies apart from Google Fonts.
- It works on GitHub Pages and when you open `index.html` straight from disk.
- All content comes from `../professional_knowledge_base.md`. Employer names are anonymized on purpose.

## Presenting

| Key | Action |
|---|---|
| `←` `→` | Previous or next section |
| `1` `2` `3` | Open a featured project |
| `M` | Show or hide more projects |
| In a project: `←` `→` | Previous or next project |
| In a project: `D` | Switch between architecture and demo |
| `Esc` | Close the project |

Each project has its own link: `index.html#p/<id>`.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Page skeleton: hero, projects, career, tech stack, education, and the project overlay |
| `assets/data/portfolio.js` | **Single source of data**: profile, capabilities, tools, experience, projects (CAR + diagram + media), education |
| `assets/data/icons.js` | Generated. Brand logos (Simple Icons) and UI icons (Lucide), inlined so the site works without fetch |
| `assets/js/app.js` | Renders everything from the data file; overlay, career Gantt, keyboard shortcuts, deep links |
| `assets/css/site.css` | All styles (Grounded dark design system) |
| `tools/build-icons.mjs` | Rebuilds `icons.js` from the icons referenced in the data file |
| `call_audit_ai.html` and the other old case-study pages | Redirects to `index.html#p/<id>`, kept so links in the CV and Upwork keep working |
| `prototipo_dashboard_auditorias.html` | Interactive prototype (fictional data) shown as the Call Auditor demo |
| `images/`, `videos/` | Media used as project demos |

## Adding a project

1. Add an entry to `projects` in `assets/data/portfolio.js`: `car` (context, action, result numbers), `diagram` (zones → stages → nodes) and optional `media`. Set `featured: true` to show it as a big card.
2. Add its id to the matching `experience[].projects`.
3. If you used an icon that is not bundled yet, rebuild the icons (instructions at the top of `tools/build-icons.mjs`).
