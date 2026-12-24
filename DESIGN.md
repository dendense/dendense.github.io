---
name: Denslab
description: A studio site in three colours, with one large object in the middle of a white page and small sign-like type at its corners.
colors:
  paper: "#ffffff"
  ink: "#17171a"
  sun: "#ffdd33"
typography:
  display:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(33px, 6.2vw, 88px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(29px, 3.8vw, 54px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "23px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "LINE Seed JP, Hiragino Sans, Yu Gothic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  plate: "6px"
  panel: "10px"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.plate}"
    height: "48px"
  button-sun:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    height: "52px"
  stage:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
---

# Design System: Denslab

## Overview

**Creative North Star: "One Object, Four Signs"**

The home page is a white field with one large object in the middle and small capitals at the corners: the name top left, the page list top right, three facts bottom left, one action bottom right. The inner pages keep the same corners and put content where the object was. The owner pinned this composition with a reference in December 2026 (a creative developer's portfolio built around a street sign); it is a layout reference, and none of its artwork is reused.

## Colors

Three colours, near 60 / 30 / 10, set at the top of `src/index.css`. `public/favicon.svg` and the `theme-color` in each HTML file carry their own copies.

- **Paper:** the ground, and text on ink.
- **Ink:** text, primary buttons, the closing band, and the whole contact page.
- **Sun:** the lanyard strap and the name on its card, the services stage, the project in hand, the open question, actions on ink.

Quiet tones are ink mixed into paper: `ink-soft` 68%, `line` 14%, `wash` 5%.

### Named Rules
**The Three Colour Rule.** The interface and the drawn example work use no fourth hue. Screenshots of real projects keep their own colours; they and the Instagram posts on Vision are the only exceptions.

**The Sun Is a Fill Rule.** Sun is never text or an icon on paper.

**The Action Rule.** On paper a primary action is an ink plate. On ink it is a sun plate.

## Typography

LINE Seed JP only, chosen by the owner, in regular and bold. The `sign` utility (bold, capitals, -0.035em, line height 1) sets page titles, headlines and project names. The name top left is the exception: DENS in regular, LAB in extra bold. Small capitals at 12 to 15px set the frame: tagline, page list, facts. Running text, service names, steps and questions stay in sentence case.

### Japanese layer
Asked for by the owner in December 2026. All of it lives in `src/jp.ts` and stays the same in English and Indonesian.

- **Tategaki:** one short line on each inner page, set top to bottom and right to left (`tategaki` utility). Services carries 小さな店に、大きな存在感を。("Small shop, big presence.") The home page has none, at the owner's request. On phones the inner pages set it horizontally under the title.
- **Pairs:** the name, page list and home facts carry a small Japanese word beside the Latin one. The five process steps are numbered 一 to 五.
- Japanese is always bold, because only the bold weight loads Japanese glyphs. It is a second voice: nothing is said in Japanese alone.

## Layout

Edges are 20px on phones, 32px from 640px and 40px from 1024px, up to 1760px wide. On inner pages the page list is a sticky right column from 1024px. Sections are separated by space alone; steps, questions and projects are rows with a hairline above.

## Elevation & Depth

The interface is flat. The lanyard is the one real 3D object: it is lit from the top left, turns in perspective as it swings, and drops a soft shadow on the white page. Pieces on the services stage cast a soft shadow too.

## Shapes

Signs, not pills: 6px on buttons, choices and marks, 10px on the stage and the project preview.

## Components

- **Frame** (`src/shell.tsx`): name, page list and EN/ID switch, shared by all pages and held still while pages change.
- **Backdrop** (`src/pages/home.tsx`): the word PRODUCTION in LINE Seed JP Extra Bold (the weight is used only here and on LAB in the name top left), ink at 10%, from margin to margin behind the lanyard. The card hangs in front of it on wide screens; below 1024px it stands just under the card so it stays readable. Decoration only, hidden from screen readers. Home page only.
- **Lanyard (signature)** (`src/pages/lanyard.tsx`): an ink studio card on a sun strap, chosen by the owner from a reference. It can be pulled with mouse or finger, follows the hand, and swings back to rest when let go; it swings in once on load. Reduced motion skips the entrance and settles quickly. The card prints the name, a caption about the owner (`caption` in `src/i18n.tsx`), PROJECTS in sun with an underline, the Instagram handle and a QR code to `/contact/`. PROJECTS is a real link to `/projects/` laid over the print: on hover or keyboard focus a sun label, "See my Project", slides out over the word; a click opens the page, a pull from the same spot only moves the card. It is drawn in 3D (`src/lanyard/scene.ts`, Three.js, loaded after the text) with printed textures (`src/lanyard/print.ts`): a woven strap with bound edges and a stitched end that tucks into a brushed steel clip, a chrome swivel, hook and eyelet, and a thick laminated card with rounded, bevelled edges and one streak of light. Metal stays neutral grey; ink, sun and paper must match the page, so no tone mapping. Without WebGL a still picture (`public/lanyard.webp`) hangs there; render it again when the card's text changes.
- **Seasons** (`src/lanyard/seasons.ts`, shapes and textures in `src/lanyard/season-art.ts`): the lanyard wears the season of the calendar date, by the Japanese year (March spring, June summer, September autumn, December winter; `src/seasons.ts`). Winter freezes it: frost ferns creep in from the card's edges, rime covers strap and metal, icicles and snow gather; a hand on the card melts the frost under it and a hard swing shakes the snow off. Spring opens cherry blossoms on card and strap with petals falling, summer beads the card with water under the moving shade of bamboo, autumn drops maple and ginkgo leaves. The QR code always stays clear. There is no control and no label for it: the date alone decides (the owner's choice). Reduced motion shows the season without anything falling. **Blossom pink, maple red and ice blue belong to these natural things only: they are the one exception to the three colours and never reach the interface.**
- **Project index** (`/projects/`): rows on the left, one large preview on the right that wipes to the row in hand on hover or focus. Under 1024px each row carries its own screenshot. Entries live in `src/projects/index.ts`.
- **Vision** (`/vision/`): photography and videography by Cinemichi Production, whose name links to its site. Two headings, each over rows that go from three to one on phones. Photographs are Instagram's own embeds. Reels are our own 9:16 cards with the reel's cover and one mark that opens it on Instagram, because the embed squeezes a tall cover into 4:5; covers live in `src/vision/covers/`. Posts are picked by hand in `src/vision/posts.ts`; each embed keeps its place while it loads, and a plain link stands there if Instagram is blocked. The embeds keep Instagram's look and are not restyled or cropped.
- **Stage** (`/services/`): the six services, their pitch and their example work. The example products are written in English in both languages, and the note under them says the businesses are fictional.
- **Closing band:** ends Projects and Services with one step to Contact, then the contact row.
- **Contact:** the whole page is ink. Links elsewhere pass `?service=` so the choice is already made.

## Do's and Don'ts

- **Do** show each thing once, on the page it belongs to.
- **Do** keep the home page to the object and its season, the frame, three facts of a few words each and one action. The full list of services belongs to `/services/`.
- **Do** list only public projects that are ready to use: a live site, or an app with its GitHub page.
- **Don't** add cards, pills, icon tiles or a second typeface.
- **Don't** reach for torii, waves, cherry blossom or red suns. The Japanese accent is typography.
- **Don't** invent clients, numbers or quotes.
