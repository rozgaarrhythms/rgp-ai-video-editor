# Motion vocabulary

The 22 beat patterns from the shipped build, and what each is for. Reach for the
pattern that matches what the sentence is *doing*, not what it is naming.

## Entrance grammar

One house entrance used everywhere: rise 34px + scale 0.94→1 + fade, over
0.55s on `cubic-bezier(0.16, 1, 0.3, 1)`. Elements that land on a spoken word
use a slight overshoot instead: `cubic-bezier(0.34, 1.56, 0.64, 1)` over 0.4s.

Consistency here is why 22 different scenes feel like one film.

## Patterns

**Counting something**: grid of tiles filling in sequence with a big numeral
ticking to the total. Land the final number on the spoken number.
*Used for: "twenty-three design commands"*

**Naming a list**: pills sliding in from the left, one per word, exactly on
each word. Then a bracket draws and collapses them into one summary card.
*Used for: "audit, polish, bolder, quieter, animate"*

**Demonstrating a tool**: mock UI, a cursor travelling to a target, a palette
sliding up, text typing character by character.
*Used for: "you point it at a page, pick a command"*

**Comparing two things**: side by side, loser desaturates and takes a strike
through, winner scales up and takes the accent colour.
*Used for: "production code, not prototype"*

**Rejecting a category**: a wall of the bad thing, then a diagonal strike
sweeping across, desaturation, and a rotated stamp landing over it.
*Used for: "anti-slop"*

**Listing compatibility**: logo tiles appearing one per name, then gathering
tighter into a row as the sentence generalises.
*Used for: "Codex, Claude Code, GLM 5.2, any LLM"*

**Reading / processing**: document card with a scan line sweeping top to
bottom, key rows lighting up as it passes, percentage counting alongside.
*Used for: "it reads your whole brief"*

**Extracting structure**: one input node, connectors drawing out, labelled
result nodes arriving in sequence.
*Used for: "understands the implication and design language"*

**Chaos to order**: scattered rotated jittering blocks snapping into a clean
grid, labels swapping from the bad state to the good one on the snap.
*Used for: "instead of being hallucinated"*

**Many inputs, one output**: stacked source cards on the left, connectors
converging into a single result on the right.
*Used for: "Figma links, any designs on the internet"*

**Naming a person**: serif italic name at large size, a domain chip beneath,
one screenshot of their work below.
*Used for: "Emil Kowalski"*

**Accumulation to transfer**: a bar filling, then an arrow drawing into a
second card that lights up.
*Used for: "years of experience, train your LLM"*

**Posing a question**: target element ringed in accent colour, a question card
with Y/N, the answer highlighting and the target reacting.
*Used for: "should the banner be animated"*

**Alignment**: an element dragging, magenta guides appearing, a snap, a status
label flipping from "off-grid" to "aligned".
*Used for: "the placing of the elements"*

**Measurement**: hatched spacing bar between two text blocks with a px readout
counting down and settling.
*Used for: "the text and subtext need this exact spacing"*

**Summary payoff**: the items return as a stacked list, each taking an accent
border and a serif-italic verdict in sequence, one per clause. This is the most
designed frame in the film. Give it room and do not let a hero cut eat the last
stamp.
*Used for: "builds it / kills generic / feels expensive"*

**The ask**: the comment word set huge in serif italic inside typographic
quotes, a supporting line under it, then chips for what they receive.
*Used for: "comment design"*

## Rules

- **Never restate the caption on screen.** The caption already says the words.
  The graphic shows what the words mean.
- **One accent colour per scene, on one element.** Usually the thing the
  sentence is actually about.
- **Every scene needs a resting state.** Animate in, then hold. An editor (and
  a viewer) needs a beat of stillness before the next change.
- **Sub-beats inside long beats.** A 6-second beat with one entrance feels dead.
  Give it 3 internal phases.
- **Nothing crosses the caption line.** Check every scene's total height against
  the motion zone before rendering.
