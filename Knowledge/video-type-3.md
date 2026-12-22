# Video Type 3: Prompt Reveal

"Here is the video, and here is the prompt that made it."

A static four-zone 9:16 board. Nothing moves after the first three quarters of a
second except the prompt scrolling, the pulse on the red bar, and a sheen that
crosses it every 2.6 seconds. Everything else is still on purpose: the board has
to be legible at a glance on a phone while one thing scrolls.

Full visual plate, with frames and the anatomy table, is in
`Video-Architecture.html` at the project root.

## The four zones and why each exists

| Zone | Job |
|---|---|
| Main video | The proof. The clip people already reacted to |
| Comment word | The instruction, and the literal DM automation trigger |
| Reference assets | The credibility. Named elements, not a lucky one shot |
| Prompt | The payoff. Nobody reads it, it just has to look enormous |

The mechanism is the last row. The prompt's job is to make commenting obviously
cheaper than reconstructing it. If it looked short, the format would not work.

## The safe zone grid

Every coordinate resolves to one of these, measured off
`Safeguarding Rules/04-Safe-zone-guide.png`:

```
top 250   left 70   right 55 above y=860   right 193 below y=860   bottom 420
```

The 193 is the like, comment and share rail. That is why the bottom half is
narrower than the top. Widening the bottom row past x=887 puts the prompt
underneath the share button.

## Asset count is the only variable geometry

| Assets | Tile tops | Height | Reads as |
|---|---|---|---|
| 1 | 1070 | 396 | One full height plate, bottom aligned with the prompt |
| 2 | 1070, 1290 | 180 | The 003 layout, unchanged to the pixel |
| 3 | 1070, 1214, 1358 | 116 | The same column split three ways |

## Building one

Do not re-derive this format and do not hand-build it. Use the tool:

```
Video editing tools/Prompt reveal template/Start Prompt Reveal.command
```

Double click it. A browser opens at localhost:7300 with four inputs and a live
9:16 preview driven by the composition's own coordinates. Output lands in
`projects/<name>/` with its assets, its prompt, and a RENDER-SPEC.md. Building
again with the same name gives V2, V3; nothing is overwritten.

It costs no tokens, needs no account, and nothing leaves the machine.

The folder is self contained and shareable. Zip it and send it; the recipient's
first run rebuilds `template/node_modules` and downloads its own headless shell.

## Writing the prompt

Shot lines only render red when they start with a bracket. `[12]` is a shot
direction. `SHOT 12:` falls through to body text. Section headings match
`^[A-Z][A-Z /]+:` so `SUBJECT:` and `NEGATIVE PROMPT:` render bright, and the
`@handles` on the first line render in the accent colour.

The handles shown under each reference tile are read out of the prompt, in order
of first appearance. They are instruction, not decoration: someone running the
prompt has to create elements under those names for it to resolve.

## The comment word

It is the DM automation trigger, so the same word must appear in the Instagram
caption. See `Knowledge/caption-strategy.md`. An open ask like "let me know in
the comments" is not a trigger, and inventing one the video does not say is
worse than having none.

## Fonts, and what may not travel

Every glyph on the board is Menlo except the red bar, which uses
`BRAND.fonts.sans` at weight 900.

RR renders that bar in licensed Helvetica Neue Black. **Those files are
deliberately not in the kit**, because the folder is meant to be handed to other
people and shipping them would be redistribution. The kit falls back to system
Helvetica, which reads slightly lighter. To restore the full weight on your own
copy, drop a face you are licensed to embed into `template/public/fonts` and
list it in `src/brand.ts`.

The Poppins in `app/fonts/` is the builder interface only. It never touches the
video, and it is OFL, so it ships legally.

## Where the format lives

The canonical composition is the kit's copy:

```
Video editing tools/Prompt reveal template/template/src/PromptReveal/index.tsx
```

`Reels/rr-reel-template/src/PromptReveal/` is a second copy kept for Remotion
Studio only. Both files carry a header comment saying which is which. Two copies
is the price of the kit being zippable; keep them in sync, or make the edit in
the kit and copy back.

`app/index.html` mirrors the SPEC numbers to draw its live preview. Change a
coordinate in the composition and change it there too, or the preview lies.

## What the first real use taught us

Three bugs surfaced the first time Manvendra ran the tool himself, and they share one
root cause worth remembering: **curl is not a browser**. The streaming path had
been verified with curl and was broken in Chrome.

1. Chrome withholds a `text/plain` body from `fetch`'s reader until roughly 512
   bytes arrive, so it can sniff a MIME type. The build log emits short lines and
   then blocks on ffmpeg, so the progress bar sat at "Starting" for the whole
   render. Fix: `X-Content-Type-Options: nosniff`.
2. `String.matchAll` throws a TypeError on a non-global regex. The progress
   parser called it without `/g`, inside the stream read loop, so it threw on the
   first chunk and killed the read. **The render finished correctly every time**
   and wrote a complete file; the interface simply never found out. The loop is
   now wrapped so a display bug can never stop a read again.
3. `render()` rebuilds the status line from form validity, so late async events,
   video metadata and image decode, reset a finished build's "Done" back to
   "Ready to build" a beat later. A finished build is now held separately and
   outranks validity.

Verify any streaming or upload path by driving real Chrome, not curl.

Two things changed while fixing those. The multipart parser splits on bytes
instead of going through `email.parser`, which decoded the whole upload as text
and would have crawled on a 40MB video. And the project name no longer
auto-fills from names like `hf_20260717_015431_d282ffe2-...`; hex and timestamp
chunks are stripped, and the field is left empty if nothing readable survives.
