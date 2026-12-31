# Code Connect files

One file per Figma component in Vois Core. Each says which code component it is, with a short example.
Publishing them links all of them in one go. `figma.config.json` in `registry/` points here.

Run from `registry/`:

    read -rs FIGMA_ACCESS_TOKEN && export FIGMA_ACCESS_TOKEN   # paste the token, press Return
    npx -y @figma/code-connect@latest connect publish --force -f code-connect/primary-button.figma.ts   # one first
    npx -y @figma/code-connect@latest connect publish --force                                           # then all

- The token needs Code Connect: Write and File content: Read.
- `--force` replaces links made by hand in the Code Connect window.
- Publish the Figma library first, so new variants (Alert Placement) exist.
- Professional plan: one active library (Vois Core) and one framework (React).
- The examples are minimal and type-checked once by hand; nothing checks them in CI yet.
