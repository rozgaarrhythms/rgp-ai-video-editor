# Layout: 1080x1920 @ 30fps

Numbers from the shipped V2 build. They are tuned against the Instagram Reels
safe zone, not chosen for looks.

## Instagram chrome

From `Safeguarding Rules/04-Safe-zone-guide.png`:

| Edge | Covered |
|---|---|
| Top | 250px (Reels header, camera icon) |
| Bottom | 420px (username, caption, audio) |
| Left | 70px |
| Right | 55px above y≈1110, then **193px** below it (like/comment/share rail) |

**Usable: y 250 to 1500.** The speaker's face must finish above 1500.

## Bands

```
y    0-250   IG header. Keep empty.
y  258-334   Chip row: minimap left, section chip beside it
y  372-1022   MOTION ZONE (936 x 650), the only band that changes
y  1058         Caption baseline. NEVER MOVES.
y  1300-1960  Room card: rounded top (28px), straight bottom, 40px bleed
                left 44, width 992
```

Speaker head-top: **1156** in strip, **1004** in hero.
That puts him 144px clear of the card's top edge, and his whole face above 1500.

## Speaker plate

```ts
PLATE = { w: 1400, h: 960, anchorX: 560, anchorY: 260 }
SPEAKER_MODE = {
  strip: { scale: 1.3, headY: 1156 },
  hero:  { scale: 2.0, headY: 1004 },
}
left = W/2 - anchorX * scale
top  = headY - anchorY * scale
```

`anchorY` is the subject's head-top in plate coordinates, so `headY` is literally
where his head lands on the stage. Re-derive both per shoot with
`scripts/measure_subject.py`, then verify on one strip still and one hero still.

## Type

| Role | Font | Size | Weight |
|---|---|---|---|
| Caption | Helvetica Neue | 54 | 700, -0.02em |
| Hook title | Helvetica Neue Black + Cormorant Bold Italic | 96 / 108 | 900 / 700 |
| Section chip | Helvetica Neue | 34 | 700 |
| Scene headline | Helvetica Neue Black | 48-56 | 900, -0.02em |
| Editorial accent | Cormorant Garamond Bold Italic | 46-58 | 700 italic |
| Small label | Helvetica Neue | 20-28 | 500-700, 0.12-0.16em, uppercase |

The two-font pairing is the format's signature: heavy grotesque for structure,
serif italic for the one word per scene that carries the idea.

## Colour

```
stage    #070707     card     #131313    cardHi  #1B1B1B
border   #262626     borderHi #3A3A3A    muted   #6E6E6E    dim  #3D3D3D
ink      #FFFFFF     red      #F0313D    cream   #F5F0E8
```

Red is used sparingly: the chip's left bar, one accent word per scene, active
states. Everything else is greyscale plus whatever colour the assets bring.

## Stage treatment

- Dot grid: `radial-gradient(#3D3D3D 1px, transparent 1px)`, 34px, opacity 0.16
- Centre lift: `radial-gradient(115% 68% at 50% 34%, rgba(255,255,255,0.045), transparent 62%)`
- Top/bottom edge falloff so the frame edges do not read as hard cuts

## Glow (warm, never cool)

```css
/* on the cutout */
drop-shadow(0 0 30px rgba(255,241,206,0.22))
drop-shadow(0 0 90px rgba(255,214,130,0.12))
drop-shadow(0 20px 48px rgba(0,0,0,0.92))

/* ground glow behind him */
radial-gradient(50% 50% at 50% 50%, rgba(255,226,158,0.15), transparent 70%)
```
