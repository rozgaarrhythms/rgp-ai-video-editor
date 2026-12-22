# Prompt Reveal

Makes one thing: a 9:16 reel that shows an AI video next to the prompt that
made it, with a comment word people are asked to type.

```
  MAIN VIDEO          the proof, the clip people already reacted to
  COMMENT <WORD>      the instruction, and the DM automation trigger
  REFERENCE ASSETS    the credibility, the named elements the prompt uses
  PROMPT              the payoff, scrolling past, too long to copy down
```

The layout never changes. That is the point. Only the four inputs change.

## Running it

Double-click **Start Prompt Reveal.command**. A browser tab opens at
`localhost:7300`. Fill the four fields, watch the preview on the right update as
you type, press Build.

First run installs the render engine and takes a few minutes. Every run after
that is instant.

Nothing leaves the machine. There is no account, no API key, no upload.

### Needs installed

| | |
|---|---|
| macOS | tested on 14 and later |
| python3 | ships with Xcode command line tools |
| node | `brew install node` |
| ffmpeg | `brew install ffmpeg` |

The launcher checks all four and tells you what is missing.

## The four inputs

**1. Main video.** Any 16:9 export. It is re-timed to constant 30fps before
compositing, which is what stops audio drifting against the cuts. Its length
sets the length of the whole reel, and the prompt scroll re-times itself to fit.

**2. Comment word.** Goes in the red bar in reverse type. Put the same word in
the Instagram caption, because that is the string the DM automation matches on.
An open ask like "let me know in the comments" is not a trigger.

**3. Reference assets.** One, two or three images. One fills the column as a
single tall plate. Two or three split it. Leave the handle blank and it is read
from the `@names` in your prompt, in the order they first appear.

**4. Prompt.** Pasted verbatim. Lines starting `[1]` render red as shot
directions, lines like `SUBJECT:` render bright as headings. Everything else is
body. Nobody reads it in full and nobody is meant to, its job is to look
expensive enough that commenting is cheaper than rebuilding it.

## What comes out

```
projects/<your project name>/
  <name>-V1.mp4        1080x1920, 30fps, h264 + aac
  RENDER-SPEC.md       what was built, from what, at what settings
  assets/              the originals you dropped in
  data/prompt.txt      the prompt, verbatim
  data/meta.json       everything the render read
  build/               the normalised plate and the cropped tiles
```

Build again with the same project name and you get `-V2`, `-V3`. Nothing is
ever overwritten.

## Changing the look

Three colours in `template/src/brand.ts` re-skin the whole board:

```ts
signal: '#F0313D',   // comment bar, shot numbers, scroll progress
stage:  '#070707',   // the ground
cream:  '#F5F0E8',   // the trigger word
```

Everything else is format, not brand. The safe-zone grid, the scroll easing, the
pulse and the stagger live in `template/src/PromptReveal/index.tsx`, which is
commented with the reason behind each number. The coordinates are pinned to the
Instagram Reels safe zones, so widening the bottom row puts the prompt under the
share button.

### Making the comment bar heavier

Every glyph on the board is Menlo except the red bar, which wants a heavy
grotesque. This kit ships without one, because the font Rozgaar Rhythms uses is
commercially licensed and cannot be redistributed. Out of the box the bar falls
back to your system Helvetica, which has no true 900 and reads a little lighter.

To fix it on your own copy: drop an `.otf` or `.ttf` you are licensed to embed
into `template/public/fonts/`, then in `src/brand.ts` add it to `fontFiles` and
point `fonts.sans` at its family name. Free options that suit the format are
Archivo Black, Anton and Inter Black, all SIL Open Font License.

The Poppins in `app/fonts/` is the builder interface only. It never touches the
video. It is OFL and its licence travels with it.

## If it breaks

**Nothing happens on double-click.** Right-click the .command file, Open, then
Open again at the warning. macOS blocks downloaded scripts on first launch.

**Port already in use.** An older copy is still running. Quit that Terminal
window, or change `PORT` at the top of `app/app.py`.

**Build fails at "normalising".** ffmpeg cannot read the video. Re-export it as
h264 mp4 and try again.

**The render is slow.** Concurrency is set to 4 in `template/remotion.config.ts`.
Raise it on a machine with more cores.

## Sharing this folder

Zip it and send it. It is self-contained apart from `template/node_modules`,
which the recipient's first run rebuilds. Delete `projects/` before you zip if
you do not want your own videos going with it.
