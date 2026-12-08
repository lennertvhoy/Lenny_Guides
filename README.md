# Lenny Guides — Field Manual

Practical field manual for AI coding workflows, prompts and failure postmortems, Arch/Wayland Linux systems, local AI infrastructure, teaching labs, and *The Last Light*.

**Live site:** https://lennertvhoy.github.io/Lenny_Guides/

> Consolidates the original `Lenny_Guides` repository, four years of hands-on AI/Linux/systems notes, and *The Last Light* into a single bilingual publication.

## Structure

- **Home** — Field manual overview, foundational essays (`essays/`), and interactive tools (`interactive/`).
- **Ideas & Archive** — Open problems, 4-year field notes, project graveyard, and from-chat-to-silicon explainer (`ideas/`).
- **AI Playbooks** — Repo-first workflows (`ProjectState`, `StudyState`), wave orchestration, reusable skills, templates, and operational safety boundaries (`workflows/`, `safety/`).
- **Prompts & Postmortems** — Concrete prompt patterns, observed agent failure modes, engineering heuristics, and no-BS glossary (`prompts/`).
- **Linux & Local AI** — Daily-driver Arch/Omarchy notes, Wayland ergonomics, input acceleration, X3D/gaming coexistence, Wine/Proton fixes, disk survival, dotfiles, ROCm local TTS, zero-dependency MCP servers, local-vs-cloud routing, and benchmarks (`linux/`, `local-ai/`).
- **Systems & Teaching** — Student setup, Herdr, Tailscale, Termux, Mullvad + Tailscale split tunneling, mobile front door, classroom lab checklists, and legacy StateDD/StudyDD redirects (`getting-started/`, `guides/`, `systems/`, `teaching/`).
- **The Last Light** — Rescued 22-chapter book edition with 7 appendices (`docs/book/`).

English (`en`) is the canonical language. Dutch translations (`.nl.md`) are served via `mkdocs-static-i18n` with fallback to English and kept consistent using `docs/TRANSLATION_GLOSSARY.md`.

## Repository layout

- `docs/` — Markdown source for all guides, essays, and book chapters.
- `mkdocs.yml` — MkDocs Material configuration, Mermaid fences, i18n, and navigation.
- `requirements.txt` — Pinned Python dependencies (`mkdocs`, `mkdocs-material`, `mkdocs-static-i18n`).
- `.github/workflows/pages.yml` — Strict CI build (`mkdocs build --strict`) and GitHub Pages deployment.

## Local development

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
mkdocs serve
```

Then open `http://127.0.0.1:8000/Lenny_Guides/`.

To verify there are no broken links or missing navigation targets before pushing:

```bash
mkdocs build --strict
```

## License

Dual-licensed by Lennert Van Hoyweghen:
- **Code, templates, and site configuration:** [MIT License](LICENSE)
- **Editorial content, guides, and *The Last Light*:** [CC BY-SA 4.0](LICENSE)
