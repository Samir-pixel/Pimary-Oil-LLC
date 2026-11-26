# Primary Oil L.L.C. — Swiss Automotive & Petrochemical Design System

## 1. Visual Direction
- **Archetype:** Swiss International Typographic Grid × European Petrochemical Engineering (inspired by **Polestar**, **Fuchs Petrolub**, **Porsche Classic Motoroil**, **Braun**, **Linear**).
- **Anti-AI Principles:**
  1. **Zero `Oswald` / screaming `ALL-CAPS`:** Calm, authoritative **Sentence case** in `Manrope` (`-0.03em` tracking).
  2. **Zero CSS graph-paper grids, yellow card-top stripes, or yellow-orange gradients:** 92% architectural monochrome (`#0A0C0F` Carbon Obsidian, `#FFFFFF` Pure Sheet, `#F4F4F1` Raw Stone, `#DFE2E7` 1px hairline rules) + 8% flat **Refined Liquid Amber (`#D89B22`)**.
  3. **Zero "Card Soup":** Shared `1px` hairline structural matrices (`gap: 1px; background: #DFE2E7`), asymmetric sticky editorial headers (`360px` left column + structural spec list on right), and monumental annual-report figures (`2005`, `1 000 м²`, `18`, `Весь РТ`).
  4. **Swiss Technical Specimen Plates:** Studio-grade technical packaging plates with authentic brand calibration stripes (`North Sea`, `ZIC`, `Shell`, `Sakura`) and bold `SAE` / `ISO` index typography.

## 2. Typography Stack (Cyrillic + Latin)
| Role | Font Family | Weights | Case & Tracking |
|------|-------------|---------|-----------------|
| Headings (`h1`–`h4`, brand, buttons) | `Manrope` | `500`, `600`, `700`, `800` | Sentence case, `-0.025em` to `-0.035em` |
| Body & UI Forms | `Inter` | `400`, `500`, `600` | Normal, `line-height: 1.55` |
| Technical Indices (`SAE`, `API`, `TJS`, phones) | `JetBrains Mono` | `500`, `600` | `font-variant-numeric: tabular-nums` |

## 3. Color Tokens
- `--c-carbon`: `#0A0C0F` (Header, Hero, Request block, Primary buttons on light surfaces, Admin sidebar)
- `--c-carbon-elevated`: `#11151B`
- `--c-paper`: `#FFFFFF`
- `--c-stone`: `#F4F4F1`
- `--c-stage`: `#F2F2EF` (1:1 catalog studio stage)
- `--c-ink`: `#0F1318`
- `--c-muted`: `#525A65` (WCAG AA >= 4.5:1)
- `--c-rule`: `#DFE2E7` (1px architectural hairline)
- `--c-amber`: `#D89B22` (Flat Refined Liquid Amber — Hero primary CTA & subtle active accents)

## 4. Accessibility & Touch Rules
- Minimum touch target: `44px × 44px` (`48px` on primary mobile CTAs) with `>= 8px` gap.
- Visible `:focus-visible` `2px solid #D89B22` outline across all interactive elements.
- Full `prefers-reduced-motion: reduce` support.
