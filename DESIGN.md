---
name: Redline
description: A contract lying on a lamp-lit desk at night, warm dark wood and brass fittings, flagged with plastic index tabs at every sentence that crosses a red line.
colors:
  desk: "#1a1612"
  desk-deep: "#2b251f"
  paper: "#231e19"
  paper-bright: "#1f1a16"
  toner: "#f3ede2"
  toner-soft: "#b8ad9c"
  rule: "#3a322a"
  highlight: "rgb(241 225 90 / 0.13)"
  stone: "#c4a46c"
  stone-hover: "#d6b984"
  stone-ink: "#1a1612"
  red: "#d0412b"
  severe: "#b9381f"
  severe-on: "#ffffff"
  severe-wash: "#2b1612"
  severe-ink: "rgb(158 44 21)"
  moderate: "#d9661f"
  moderate-on: "#171716"
  moderate-wash: "#2c1a10"
  moderate-ink: "rgb(217 102 31)"
  minor: "#e2a11b"
  minor-on: "#171716"
  minor-wash: "#2a2112"
  minor-ink: "rgb(226 161 27)"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(2.2rem, 6vw, 4.6rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "0.08em"
    textTransform: "uppercase"
  page-title:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.85rem, 3vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.12
  wordmark:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.01em"
  brand-name:
    fontFamily: "Playfair Display, Georgia, serif"
    fontWeight: 500
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.85rem, 3.2vw, 2.6rem)"
    fontWeight: 400
    lineHeight: 1.15
  title:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    letterSpacing: "0.02em"
  body:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "tnum"
  lead:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  action:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    letterSpacing: "0.14em"
    textTransform: "uppercase"
  small:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  document:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(0.98rem, 1.15vw, 1.0625rem)"
    fontWeight: 400
    lineHeight: 1.62
  clause-number:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "0.95rem"
    fontFeature: "tnum"
  label:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0.12em"
  tab-label:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "0.12em"
  field-label:
    fontFamily: "Jost, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  none: "0px"
  stamp: "2px"
  tab: "3px"
spacing:
  gutter: "clamp(16px, 4vw, 64px)"
  column-gap: "clamp(20px, 3vw, 48px)"
  band: "clamp(56px, 8vw, 112px)"
  band-landing: "clamp(48px, 6vw, 88px)"
  sheet-pad: "clamp(20px, 3.4vw, 52px)"
  sheet-pad-r: "clamp(44px, 4vw, 60px)"
  tab-in: "clamp(32px, 3vw, 44px)"
  tab-out: "108px"
  tab-out-phone: "94px"
components:
  button-primary:
    backgroundColor: "{colors.stone}"
    textColor: "{colors.stone-ink}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
    padding: "0 32px"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.stone-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.toner}"
    typography: "{typography.action}"
    rounded: "{rounded.none}"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.toner}"
    typography: "{typography.document}"
    rounded: "{rounded.none}"
    padding: "{spacing.sheet-pad}"
  field:
    backgroundColor: "{colors.paper-bright}"
    textColor: "{colors.toner}"
    rounded: "{rounded.none}"
  checkbox-checked:
    backgroundColor: "{colors.red}"
  tab-severe:
    backgroundColor: "{colors.severe-ink}"
    textColor: "{colors.severe-on}"
    typography: "{typography.tab-label}"
    rounded: "{rounded.tab}"
    width: "{spacing.tab-out}"
    height: "42px"
  tab-moderate:
    backgroundColor: "{colors.moderate-ink}"
    textColor: "{colors.moderate-on}"
    typography: "{typography.tab-label}"
    rounded: "{rounded.tab}"
    width: "{spacing.tab-out}"
    height: "42px"
  tab-minor:
    backgroundColor: "{colors.minor-ink}"
    textColor: "{colors.minor-on}"
    typography: "{typography.tab-label}"
    rounded: "{rounded.tab}"
    width: "{spacing.tab-out}"
    height: "42px"
  tab-hover:
    transform: "translateY(-4px)"
    transition: "200ms cubic-bezier(0.4, 0, 0.2, 1)"
  slip-severe:
    backgroundColor: "{colors.severe-wash}"
    textColor: "{colors.toner}"
    rounded: "{rounded.none}"
  slip-moderate:
    backgroundColor: "{colors.moderate-wash}"
    textColor: "{colors.toner}"
    rounded: "{rounded.none}"
  slip-minor:
    backgroundColor: "{colors.minor-wash}"
    textColor: "{colors.toner}"
    rounded: "{rounded.none}"
  stamp-severe:
    backgroundColor: "{colors.severe}"
    textColor: "{colors.severe-on}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px 2px"
  stamp-moderate:
    backgroundColor: "{colors.moderate}"
    textColor: "{colors.moderate-on}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px 2px"
  stamp-minor:
    backgroundColor: "{colors.minor}"
    textColor: "{colors.minor-on}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px 2px"
  stamp-plain:
    textColor: "{colors.toner-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px 2px"
  password-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.toner}"
    rounded: "{rounded.none}"
    padding: "2rem 2rem 2.25rem"
    backdrop: "blur(14px) over rgb(26 22 18 / 0.55)"
---

# Design System: Redline

> **History.** Redline began as a laser-printed contract on a grey desk (light theme, Archivo).
> On 2026-12-17 the owner moved it to a dark, cinematic night theme: Playfair Display, Jost, a
> lowercase wordmark struck through in red, law icons and rise-in motion. On 2026-12-18 the
> near-black was softened into a lamp-lit study with an aged brass accent, the landing page was
> reorganised, and the flags got one fixed width and a hover lift. On 2026-12-19 a password card
> went over the landing page. This file describes that current state; `app/globals.css` is the
> source of truth where they differ.

## Overview

**Creative North Star: "The Flagged Contract, at Night"**

Redline is a contract lying on a lamp-lit desk at night, with translucent plastic index tabs stuck at every sentence that crosses one of the reader's red lines. The document is the demonstration and, in the app, the working surface: warm dark panels carry the text, a faint highlighter marks each cited sentence, and a tab at the panel's edge carries the tier word. Pulling a tab out opens a flag slip in that tab's wash.

The register is a law library after hours: warm dark wood, brass fittings, one shaft of lamplight. It stays sober and legible rather than moody. Density is reading density: the contract in a serif, the interface in a plain geometric sans, headings in a high-contrast display serif. Depth comes from panels lying on the desk (one soft shadow and a hairline edge), never from cards, glass or glows. Corners are square.

The signed-in app shell inherits this world. The panel and its tabs become the result view; navigation and forms stay plain and familiar. The world shows in type, colour, tab inks and tier stamps, not in costume.

**Key characteristics:**
- Warm dark desk, slightly lighter panels with a hairline edge and one soft shadow.
- Warm off-white ink; contract text in Source Serif 4.
- A faint highlighter wash with a thin yellow underline behind every cited sentence.
- Three tier inks (Severe red, Moderate orange, Minor amber), each always paired with its tier word.
- One brass accent for the primary action and a few fittings; one red for the wordmark strike and choices made.
- Playfair Display for headings and the wordmark; Jost for the interface, buttons, stamps and tabs.
- Square corners; ruled rows instead of cards.

## Colors

A warm dark neutral palette (desk, paper, toner), one brass accent, one red, a highlighter, and three tier inks that appear only where a flag exists. Mood references were the owner's photos of law libraries and brass scales in low light, used for colour and light only: there are no photographs on the page.

### Accents
- **Aged Brass** (stone, hover stone-hover, text stone-ink): the primary action's fill, the scales icon, the brass serif numbers on the redline list, the dots between document types, and link underlines on the landing page. The fittings on a desk lamp. Not for status or severity.
- **Strike Red** (red): the line through the wordmark, the underline under the product name in running text, the strikes in the hero, ticked boxes, and the chosen party's edge. It marks something the reader chose or the product's name, never a flag.

### Highlighter
- **Highlighter** (highlight, a 13% yellow wash): behind every cited sentence, with a thin yellow underline, and as the text selection colour. No multiply on the dark panel. It marks evidence, never decoration.

### Tier inks
- **Severe Red** (severe / severe-on / severe-wash / severe-ink): white text on the stamp and tab.
- **Moderate Orange** (moderate / moderate-on / moderate-wash / moderate-ink): dark text on the stamp and tab.
- **Minor Amber** (minor / minor-on / minor-wash / minor-ink): dark text on the stamp and tab.

Each tier has four roles: the solid stamp ink, its on-ink text colour, a dark wash for the slip, and a tab plastic ink. The plastic inks are authored in code as bare RGB triplets (`--severe-ink: 158 44 21`) so a tab can apply them at two alphas (see Tabs); they are never used opaque on their own.

### Neutral
- **Desk** (desk, `#1a1612`): the page background everywhere.
- **Desk Seam** (desk-deep): the deeper wood between bands and behind the hero.
- **Panel** (paper): every sheet, form panel, result list and the password card.
- **Inset** (paper-bright): fields, the party options and secondary button hovers, a shade darker than the panel.
- **Ink** (toner, `#f3ede2`): all primary text and the focus ring.
- **Soft Ink** (toner-soft): secondary text, captions, field labels, the plain "No flag" stamp.
- **Edge** (rule): the hairline round each panel and between rows.

### Named Rules
**The Word Before Ink Rule.** Severity is always the tier word (Severe, Moderate, Minor). Ink repeats it; ink never carries it alone. A tab, stamp or slip without its word is a bug.

**The Ink Is Earned Rule.** Tier inks and their washes appear only on a flag, its tab, its slip or its stamp. They are never used for links, buttons, section accents or status unrelated to a flag. Brass and red have their own fixed jobs above.

**The Evidence Highlight Rule.** The highlighter marks a sentence the product cites, and nothing else.

## Typography

**Display Font:** Playfair Display (with Georgia, serif), regular weight
**Interface Font:** Jost (with Helvetica Neue, Arial, sans-serif)
**Document Font:** Source Serif 4 (with Georgia, serif)

**Character:** Three faces with fixed jobs. Source Serif 4 is the contract's own voice; anything quoted from a document is set in it. Playfair Display carries headings, the wordmark and the product name in running text. Jost is the plain interface voice, and in tracked capitals the print on buttons, stamps and tabs. All three are self-hosted variable fonts. Body text is weight 400: light text on a dark ground reads thinner, so nothing lighter.

### Hierarchy
- **Display** (Playfair 400, clamp(2.2rem, 6vw, 4.6rem), 1.12, 0.08em, uppercase): the landing headline only.
- **Page Title** (Playfair 400, clamp(1.85rem, 3vw, 2.75rem), 1.12): the headline of every app page (check, sign-in, library, Data Policies).
- **Wordmark** (Playfair 400, 1.875rem, 0.01em, lowercase "redline" with a 2px red strike): the masthead.
- **Brand Name** (Playfair 500 with a thin red underline): "redline" where it names the product in running text, set through `brand()` and `<Brand />`. Where "redline" means one of the checks ("a redline", "your redlines") it stays plain.
- **Headline** (Playfair 400, clamp(1.85rem, 3.2vw, 2.6rem), 1.15): section headings.
- **Title** (Jost 500, 1rem, 0.02em): sub-headings inside a section.
- **Lead** (Jost 400, 1.125rem, 1.6, soft ink): the short text beside each landing section.
- **Body** (Jost 400, 1.0625rem, 1.55, tabular numerals): interface prose at a 32 to 34rem measure.
- **Action** (Jost 500, 0.9375rem, 0.14em, uppercase): button labels.
- **Small** (Jost, 0.9375rem) and **Caption** (Jost, 0.875rem, soft ink): secondary lines and hints.
- **Document** (Source Serif 4 400, clamp(0.98rem, 1.15vw, 1.0625rem), 1.62): contract text, quoted source sentences, counter-offers. Clause numbers 600.
- **Clause Number** (Source Serif 4, 0.95rem, brass, tabular): the numbers on the landing redline list.
- **Label** (Jost 500, 0.75rem, 0.12em, uppercase): the tier word on stamps. **Tab Label** is the same at 0.8125rem on tabs (0.75rem, 0.04em below 560px).
- **Field Label** (Jost 700, 0.75rem, 0.06em, uppercase, soft ink): names a field inside a slip ("Source sentence", "Counter-offer"). It labels content directly below it; it is never a heading kicker.

### Named Rules
**The Quoted In Serif Rule.** Every sentence taken from the user's document is set in Source Serif 4 and quoted exactly; interface text never uses the document serif.

**The Tab Print Rule.** Uppercase tracking belongs to the tier word, button labels, slip field labels and the landing headline. Other headings are sentence case.

## Layout

A 12-column grid inside a 1400px container with fluid gutters (gutter) and column gaps (column-gap). Panels reserve extra right padding (sheet-pad-r) so tabs can sit part on the panel (tab-in) and part past its edge (tab-out, a fixed 108px, 94px below 560px).

The landing page runs, top to bottom:
1. **Hero:** the scales icon, the headline and the support list over a dim, drifting contract with its flagged clauses struck through, under a vignette and one faint diagonal shaft of warm light. The primary action fades in last.
2. **Rules:** "redline reads" and the six document types on one line with brass dots, then "redline targets" and the eleven redlines numbered like contract clauses in brass serif numerals.
3. **Try it:** the sample contract with its tabs, over a soft warm pool of light that runs full width.
4. **Disclaimers:** a full-width section titled "Disclaimers" with three notes side by side (not legal advice; scans and photos; your contract text). The owner wants them called out by title for legal protection.
5. **Close:** the closing call to action.

Landing bands have no dividing lines: the ground shifts slightly between them and each section rises in as it scrolls into view. Band padding is clamp(48px, 6vw, 88px) on the landing page and clamp(56px, 8vw, 112px) elsewhere. On wide screens the short left-hand text stays in view (sticky) beside the long panels.

Responsive rules:
- **Below 900px**: every column spans the full width; panel line-height tightens to 1.5; result rows collapse to one column.
- **Below 560px**: tabs shrink to 36px tall with 0.75rem text and 0.04em tracking; panels drop to 18px by 16px padding.
- No horizontal scroll: `overflow-x: clip` on html and body absorbs the tabs' overhang.

## Elevation & Depth

Depth is physical: panels lying on a desk. Each panel has a hairline edge and one soft shadow; tabs cast a small contact shadow and lift on hover. There are no cards, glows, glass or tonal surface ramps. The only gradients are light: the hero's vignette and shaft, and the warm pool behind Try it.

### Shadow Vocabulary
- **Panel** (`--paper-shadow`: a 1px rule-coloured edge, `0 2px 4px rgb(10 8 6 / 0.35)`, `0 30px 60px -28px rgb(10 8 6 / 0.85)`): every panel.
- **Tab at rest** (`0 1px 2px rgb(10 8 6 / 0.45), 0 1px 3px 1px rgb(10 8 6 / 0.2)`).
- **Tab on hover** (`0 4px 6px rgb(10 8 6 / 0.5), 0 10px 20px 2px rgb(10 8 6 / 0.5)`), with the tab raised 4px and an 8% white tint over its plastic, eased over 200ms with `cubic-bezier(0.4, 0, 0.2, 1)`. Pressing sets it back down. An open tab does not lift.
- **Action:** no shadow; it lifts 2px on hover and its fill brightens to stone-hover.

### Named Rules
**The Clear Then Dense Rule.** A tab is clear where it lies on the panel and dense where it sticks out. The tier word is printed only on the dense part. Never print on the clear part, and never make the whole tab one opacity.

**The Lift Not Glow Rule.** Hover on a flag is a lift and a tint, the same on every flag. No glows: they did not perform the same on every tab and were removed (owner, 2026-12-18).

## Shapes

Square everywhere. Panels, slips, fields, buttons and the password card have no radius. Stamps keep a 2px corner and tabs are square where they meet the panel and 3px-rounded on their free end only; 3px is the largest radius in the system. Structure inside a panel comes from 1px edge lines, never boxes.

## Components

### Buttons
- **Primary:** brass fill, dark text, Jost 500 tracked capitals (0.9375rem, 0.14em), at least 54px tall, 32px side padding, square. Hover brightens the fill and lifts 2px (0.35s). Focus is the global 3px ink outline at 3px offset.
- **Secondary:** transparent with ink text and the same label style; hover fills with the inset shade.
- **Quiet link:** underlined text; on the landing page the underline is brass.

### The Panel (sheet)
The contract on a panel: panel fill, panel shadow, document serif, a soft-ink caption at the top, the document title in serif 600, numbered clauses. Cited sentences sit in a highlighter mark that wraps across lines.

### Tabs (signature)
Plastic index tabs, one per flagged clause, aligned to the clause's first line and running past the panel's right edge in severity order. Every tab is the same width, wide enough for MODERATE with room on both sides. Each tab is two parts of one strip of plastic in its tier ink:
- **On the panel** (tab-in wide): clear plastic, the ink at 0.42 alpha, so the panel and its edge read through. Nothing is printed here.
- **Past the edge** (tab-out wide): dense plastic, the ink at 0.94 alpha, with the 3px free-end radius. The tier word is printed here, centred, and only here.

A tab is a real button (`aria-expanded`, controls its slip, carries the red line as hidden text). Hover lifts it 4px (see Elevation). On load, tabs stick on one at a time (0.5s, 0.15s apart, from 40px out and 3 degrees rotated).

### Flag Slip
The tab pulled out: a full-bleed band in the tier's dark wash, running from the clause text to the tab's outer end, with square corners. It holds a tier stamp and the red line, the plain statement (Jost 500), the source sentence in quoted serif under a field label, and the counter-offer in serif under a field label. It opens with a 0.45s top-down reveal.

### Tier Stamp
A small solid label in the tier ink with its word in tracked uppercase Jost. Used in slips and result rows. The plain variant (outlined in soft ink, transparent fill) marks a red line with no flag.

### Ruled Rows
Lists on panels (the ranked result, the red lines, the library) are rows separated by 1px edge hairlines, no last-row rule.

### Forms
Fields sit in the inset shade with square corners. Ticked boxes fill with strike red; radio buttons carry a red dot; the chosen party option gets a red edge and a faint red wash.

### Navigation
A masthead with the wordmark at left and, at right, "Data Policies & Disclaimers" and "Sign in" in soft-ink letterspaced links. No bar or background.

### Password Card
While the site password is on (`SITE_PASSWORD`), the landing page sits behind a fixed layer that blurs it (14px) and darkens it (desk at 55%). One panel-coloured card holds a heading with the product name ("redline is private for now"), one line of text, the password field and the primary action. A wrong password shows a short message in a soft red below the field. The blur is only the look; the proxy does the locking.

### Motion
The wordmark's letters rise in and the red line draws through them. The hero's headline, support list and its red marks, the struck clauses and then the action arrive over about 4.6 seconds. Each section rises in once as it scrolls into view. The scales tip slowly. All motion is off under reduced motion: tabs show already placed, slips open without animation, and sections are simply there.

## Do's and Don'ts

### Do:
- **Do** set every surface on the desk and every document on a panel with the panel shadow.
- **Do** print the tier word on every tab, stamp and slip; ink only repeats it.
- **Do** set every quoted document sentence in Source Serif 4, exactly as stored, with the highlighter on the panel and quotation marks in the slip.
- **Do** order tabs, slips and result rows Severe, Moderate, Minor.
- **Do** build tabs from the plastic inks, clear (0.42) on the panel and dense (0.94) past its edge, with the tier word on the dense part at 4.5:1 or better; use the solid inks for stamps.
- **Do** set "redline" as the product name through `brand()` wherever it names the product.
- **Do** keep everything legible with motion off.

### Don't:
- **Don't** use tier inks, washes or the highlighter for anything that is not a flag or a cited sentence; don't use brass or red for severity.
- **Don't** use colour alone to signal severity.
- **Don't** put content in rounded cards or add glows or glass; radius stops at 3px.
- **Don't** set interface copy in the document serif, or quoted document text in Jost.
- **Don't** add uppercase kicker labels above headings.
- **Don't** add photographs: the law-library mood is carried by colour and light only.
