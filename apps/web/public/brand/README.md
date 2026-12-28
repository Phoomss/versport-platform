# VERSPORT brand assets

`originals/` holds the eight approved PNG masters. The original `emblem/`,
`horizontal/`, `stacked/`, and `tagline/` PNG URLs still serve byte-identical
copies. The source art uses transparency and includes the approved
“Every Sport. Every Scale.” lockup.

The `athletic/`, `sport-tech/`, `future/`, `energy/`, `universal/`, and
`monochrome/` directories each contain the emblem, horizontal lockup, stacked
lockup, wordmark, and tagline lockup. Each variant has
`<variant>-on-light.webp` and `<variant>-on-dark.webp` files. The monochrome
family uses black on light and white on dark. The wordmark is cropped from the
original horizontal PNG, across the transparent gap between the emblem and text.
`manifest.json` records file paths, intrinsic dimensions, and accent colors.

| Palette    | Accent on light | Accent on dark |
| ---------- | --------------- | -------------- |
| Athletic   | `#C6F432`       | `#C6F432`      |
| Sport Tech | `#2563EB`       | `#93C5FD`      |
| Future     | `#7C3AED`       | `#C4B5FD`      |
| Energy     | `#EA580C`       | `#FDBA74`      |
| Universal  | `#059669`       | `#6EE7B7`      |
| Monochrome | `#000000`       | `#FFFFFF`      |

## Use in the web app

```tsx
import { BrandLogo } from '@/features/versport/brand-logo';

<BrandLogo variant="horizontal" appearance="auto" size="sm" />
<BrandLogo variant="emblem" appearance="dark" palette="sport-tech" size="md" />
```

Auto selects the light or dark artwork from the nearest Versport theme scope
and defaults to light outside a scope. Pass an explicit appearance when the
logo sits on a surface whose background differs from its page theme. Both the
personal header and Team Manager rail use dark artwork because their surfaces
are dark in both modes.

Platform branding defaults to Athletic. Use a predefined palette explicitly
for scoped branding. Keep uploaded event logos, team crests, event covers,
and avatars in their own components. Use an empty `alt` when adjacent text
or a labelled link already names the brand.

Sizes describe artwork box height. Use `xs` (18 px) for compact decorative
marks, `sm` (24 px) or `md` (32 px) for headers, and `lg` (44 px), `xl`
(64 px), or `2xl` (88 px) where the surface has room. The tagline lockup is
best shown at `xl` or larger. Provide clear space around the artwork and a
separate 44 px minimum target for interactive links.

## Regenerate

From the repository root, run `python apps/web/scripts/generate-brand-assets.py`
with Python 3 and Pillow 12.3 installed. This uses the existing CSS
`--color-brand` tokens on light surfaces and the dark `--color-hero-accent`
or `--color-accent` tokens. The script trims excess transparent padding,
retains the cropped alpha channel, blends recolored accent edges with adjacent
neutral artwork, and writes lossless WebP files. If future approved PNGs
change the horizontal composition, check the transparent wordmark gutter
coordinates before regenerating. Keep the compatibility copies in sync with
the corresponding PNG masters.

The supplied PNGs range from 358×260 to 2172×724 or 1536×1024, with varying
padding and some faint edge noise in the larger files. The emblem has 240 px
of visible width. `app-icons/` contains a multi-size favicon, a 192 px icon,
and a 180 px Apple touch icon. A 512 px icon awaits a higher-resolution
approved source. The icon files are available for future wiring into platform
metadata or the PWA manifest. The development preview is `/dev/brand-preview`.
