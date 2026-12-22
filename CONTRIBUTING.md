# Contributing

New templates, fixes and records of what broke are all welcome.

## Layout

- RR-style templates: code in `Reels/rr-reel-template/src/<Name>/`, spec in `Knowledge/`, build tool in `tools/<name>/`.
- Talking-head motion styles: one folder in `lumos/styles/NN-<name>/` with its own `STYLE.md`.
- Small apps that need no Remotion project: `Video editing tools/<Name>/` with a README.

## Before you open a pull request

1. `npx tsc --noEmit` passes in the Remotion project you touched.
2. The template previews with placeholders. Add its files to `media-slots.json`.
3. Stills respect the safe zone (AGENTS.md, section 4). Put one or two in the pull request.
4. There is a row for it in the README table and in AGENTS.md, section 3.

## Never commit

- API keys, tokens or `.env` files.
- Footage, faces or voices without that person's permission.
- Music, fonts, memes or clips you cannot relicense. Link to the source instead.
- Client work.
