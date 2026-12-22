# RR Reel System

## Overview
Reels are the biggest content format for RR. The user shoots footage or AI visuals are generated. Editing uses Remotion (React-based programmatic video tool). This doc covers the scripting and format classification steps, editing templates come later.

---

## Step 1: Reel Script

Every reel script has:
- 2 Hook options (different in approach, see Hook Framework below)
- Body (the core content)
- Outro / CTA

### Hook Framework

Always write 2 hooks per reel. They must be structurally different, not just reworded versions of each other.

**Hook Type A: Curiosity / Direct**
Opens with a statement or question that creates an information gap. Viewer feels they're missing something and need to keep watching to close it.
- Pattern: "Most people don't know that X..." / "Here's why X is not what you think..." / "X changed when I did this one thing..."
- Tone: Calm, confident, insider knowledge
- Works best for: Tips, tools, frameworks, breakdowns

**Hook Type B: Controversy / Bold Claim**
Opens with a strong take, a challenge to common belief, or a provocative statement. Creates tension or mild disagreement that pulls the viewer in.
- Pattern: "Stop doing X." / "X is actually hurting your Y." / "Everyone is wrong about X." / "X doesn't work anymore, here's what does."
- Tone: Direct, slightly confrontational, unapologetic
- Works best for: Hot takes, trend commentary, contrarian angles

### Script Structure

```
HOOK (3-5 seconds)
[Hook A or Hook B, write both, pick one for posting]

BODY
[Core content, the value. Keep tight. Each line should earn its place.]
[For Reels: ~30-60 seconds total. No padding.]

OUTRO / CTA
[One line. What to do next: follow, save, comment, try this.]
```

### Script Rules
- No em dashes, use commas, colons, or periods
- Write for spoken word, not reading, short sentences, natural pauses
- Each script gets: Hook A, Hook B, Body, CTA
- Label clearly so the bot and editor know which is which

---

## Step 2: Format Type

After scripting, classify the reel into one of two format types. This determines the visual production path.

### 2.1 Elements Based
**What it is:** Explainer/motion-graphics style. No real footage, no AI video. Pure text, icons, and animated elements built in Remotion.
**When to use:** Tool breakdowns, frameworks, data points, step-by-step guides, anything that works as a "whiteboard" explanation.
**Production path:** Script → Remotion template → animated elements fill the visual layer
**Status:** Remotion template to be built (editing chapter, coming later)

### 2.2 Real Life Imaginary
**What it is:** AI-generated visuals (Nano Banana character or Higgsfield-generated scenes) act as the visual layer. The script plays over these visuals as B-roll or backdrop.
**When to use:** Storytelling, concept visualization, anything that needs a "world" or character rather than a graphic.
**Production path:** Script → generate visuals (Nano Banana / Higgsfield) → store visuals → drop into Remotion template spaces
**Tools:** Higgsfield MCP (available in Claude sessions), Nano Banana character assets
**Status:** Visual generation workflow and Remotion template to be built (editing chapter, coming later)

---

## Current Build Status

| Step | Status |
|------|--------|
| Script framework (hooks + structure) | Done, v1, testing phase |
| Format type classification | Done |
| Elements Based Remotion template | Not built yet |
| Real Life Imaginary visual pipeline | Not built yet |
| Editing chapter | Not started, comes after templates |

---

## Notes for RR Bot
When generating a reel script:
1. Ask for or identify the topic and content pillar (Repurpose / Trending / Original)
2. Write Hook A (Curiosity/Direct) and Hook B (Controversy/Bold Claim), both, every time
3. Write body + CTA
4. Classify as Elements Based or Real Life Imaginary
5. Output in the labeled structure above
