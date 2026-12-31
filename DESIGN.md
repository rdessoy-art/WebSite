# DESIGN.md: how dessoyracing.com looks

Black, white, light grey, and one yellow. Large plain type, real photographs, real results. If a section needs decoration to be interesting, it needs better content.

All values live in `css/tokens.css`. All styling lives in `css/site.css`.

## Colour

| Token | Use |
|---|---|
| `--yellow` | Main button, the next event, podium marks, one full-width band on the home page |
| `--black`, `--surface-dark` | Header, hero, About, Racing Club tile |
| `--white`, `--surface` | Page background, alternate sections |
| `--ink`, `--ink-soft` | Text and secondary text |
| `--line` | 1px rules between rows |

- **Yellow is a surface, never text on white** (about 1.3:1, unreadable). Text on yellow is black.
- One yellow button per view. Other actions are underlined links or the dark `button--ink`.
- No red, no navy: those were the 2026 colours. Red in a photo, a partner's logo or a product is fine.

## Type

The visitor's system font (`--font-sans`): San Francisco on Apple devices, no download. Weights 400, 500 and 600. Sentence case everywhere, with no all-caps labels. `--text-hero` for page titles, `--text-2xl` for sections, `--text-figure` for the big season numbers.

## Layout

- `.wrap` is the 1120px column. `.section` gives the vertical space. Add `--grey`, `--black on-dark` or `--yellow` for the background.
- Prefer rows with a thin rule (`.event`, `.row-list`, `.facts`, `.tier`) to boxes with shadows. There are no shadows or gradients on the site.
- Rounded corners are for photos and buttons only.

## Images

AVIF first, WebP as the fallback. JPEG only for `og-image-*.jpg`, because link previews do not read AVIF reliably.

```html
<picture>
    <source type="image/avif" srcset="images/optimised/NAME-480.avif 480w, images/optimised/NAME-960.avif 960w, images/optimised/NAME-1600.avif 1600w" sizes="(min-width: 760px) 540px, 100vw">
    <img src="images/optimised/NAME-960.webp" srcset="images/optimised/NAME-480.webp 480w, images/optimised/NAME-960.webp 960w, images/optimised/NAME-1600.webp 1600w" sizes="(min-width: 760px) 540px, 100vw" width="960" height="640" alt="What the photo shows" loading="lazy" decoding="async">
</picture>
```

- Originals go in `images-src/`, then run `python3 tools/optimise_images.py`.
- `width` and `height` are the real size of the file in `src`. The first image on a page is not lazy.
- Logos: one size, `NAME.avif` and `NAME.webp`. Add the name to `LOGO_STEMS` in the tool. Partner logos sit on white, so use the dark-lettered version.
- Credit the photographer when known.

## Words

Short and specific. "12th in the 2026 World Sportbike Championship", not "Elite athlete status". No emoji, no exclamation marks, no "journey". Dates as 19–21 March 2027, prices as £30.

## Accessibility

Text contrast at least 4.5:1. Controls at least 44px high. Visible keyboard focus. The page works with reduced motion.

## Not covered

`card/` has its own design (yellow since 2027). `policies/` belongs to the Publisher app.
