# Design reference & color combination

Source file saved at: `design/Rent - Property Rental Booking Website.fig`
(original: `Rent - Property Rental Booking Website`, Figma prototype, exported 2026-01-31)

Extracted programmatically from `canvas.fig` (kiwi + zstd). I cannot see the rendered
image in this environment, so roles below are inferred from usage frequency, not a visual check.

## Color combination (exact values from the file)

| Role (inferred)        | Hex        | Notes                                  |
|------------------------|------------|----------------------------------------|
| Brand accent (primary) | `#b7555a`  | rose/red; most-used brand color (x33)  |
| Secondary accent       | `#ffb700`  | amber/yellow (x5)                      |
| Ink / text             | `#000000`  | black (x74)                            |
| Background             | `#ffffff`  | white (x31)                            |
| Surface / border       | `#d9d9d9`  | light gray (x23)                       |
| Dark surface           | `#0d0d0d`  | near-black (x6)                        |
| Dark surface alt       | `#1e1e1e`  | dark gray (x1; also canvas bg meta)    |
| Muted text             | `#979797`  | mid gray (x4)                          |
| Hairline / overlay     | `#0000001a`| black 10% alpha (x16)                  |
| Accent tint            | `#ff3c002b`| orange-red ~17% alpha (x3)             |
| Accent hairline        | `#ff00001a`| red 10% alpha (x1)                     |

## Reference theme (proposal; not applied to app code yet)

- primary: `#b7555a`
- accent: `#ffb700`
- background: `#ffffff`
- foreground: `#000000`
- muted-foreground: `#979797`
- border/muted: `#d9d9d9`
- dark background: `#0d0d0d` / `#1e1e1e`
- overlay: `rgba(0,0,0,0.1)`

## Notes

- This Figma is a **property-rental** reference ("Rent - Property Rental Booking Website"),
  not equipment rental. Per assignment rules, the final design must be **original**, not a 1:1
  clone, and not similar to module/conceptual examples. We'll adapt palette + layout patterns
  to the Equipment Rental Platform.
- Saving this file + recording palette only. **No app code changed.** Building will happen
  part-by-part when you command. On your first command I will apply this palette (e.g. Tailwind
  v4 `@theme` tokens in `app/globals.css`) before building the requested section.
