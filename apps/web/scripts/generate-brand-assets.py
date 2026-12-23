"""Generate lossless brand WebPs from the supplied PNG masters using Pillow."""

import json
import re
from pathlib import Path

from PIL import Image, ImageColor

WEB = Path(__file__).resolve().parents[1]
BRAND = WEB / "public" / "brand"
PRESETS = ("Athletic", "Sport Tech", "Future", "Energy", "Universal")
APPEARANCES = ("light", "dark")
SOURCE_VARIANTS = ("emblem", "horizontal", "stacked", "tagline")
# The midpoint of the transparent gutter between the emblem and lettering.
WORDMARK_START = {"light": 591, "dark": 590}


def trim(image):
    # Use visible artwork for the bounds. The raster masters also contain
    # isolated near-transparent pixels well outside the composition.
    alpha = image.getchannel("A")
    bounds = alpha.point(lambda value: 255 if value >= 16 else 0).getbbox()
    if bounds is None:
        raise ValueError("Brand source has no visible artwork")
    left, top, right, bottom = bounds
    return image.crop(
        (max(0, left - 2), max(0, top - 2), min(image.width, right + 2), min(image.height, bottom + 2))
    )


def recolor(image, accent, neutral, monochrome=False):
    output = image.copy()
    pixels = output.load()
    for y in range(output.height):
        for x in range(output.width):
            red, green, blue, alpha = pixels[x, y]
            if not alpha:
                continue
            if monochrome:
                pixels[x, y] = (*neutral, alpha)
            elif green > red + 2 and green > blue + 5:
                # Saturated lime maps directly to the token. Intermediate
                # colors at a neutral/accent seam blend toward the original
                # neutral tone. The source alpha remains intact.
                weight = min(1, (green - blue) / 150)
                color = tuple(round(base + (target - base) * weight) for base, target in zip(neutral, accent))
                pixels[x, y] = (*color, alpha)
    return output


def palette_tokens():
    styles = (WEB / "src" / "app" / "versport-tokens.css").read_text(encoding="utf-8")
    for preset in PRESETS:
        colors = {}
        for appearance in APPEARANCES:
            selector = f"[data-versport-theme='{preset} / {appearance.title()}']"
            blocks = re.findall(re.escape(selector) + r"\s*\{([^}]*)\}", styles)
            tokens = dict(re.findall(r"(--color-[a-z-]+): (#[0-9a-fA-F]{6});", "\n".join(blocks)))
            color = tokens["--color-brand"] if appearance == "light" else tokens.get(
                "--color-hero-accent", tokens["--color-accent"]
            )
            colors[appearance] = color.upper()
        yield preset.lower().replace(" ", "-"), colors
    yield "monochrome", {"light": "#000000", "dark": "#FFFFFF"}


def save(image, relative_path, **options):
    path = BRAND / relative_path
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, **options)
    return {"src": f"/brand/{relative_path}", "width": image.width, "height": image.height}


def main():
    sources = {}
    for appearance in APPEARANCES:
        for variant in SOURCE_VARIANTS:
            path = BRAND / "originals" / f"versport-{variant}-on-{appearance}.png"
            with Image.open(path) as master:
                image = master.convert("RGBA")
            sources[variant, appearance] = trim(image)
            if variant == "horizontal":
                sources["wordmark", appearance] = trim(
                    image.crop((WORDMARK_START[appearance], 0, image.width, image.height))
                )

    manifest = {"palettes": {}, "appIcons": {}}
    for palette, colors in palette_tokens():
        family = {"accents": colors, "variants": {}}
        manifest["palettes"][palette] = family
        for (variant, appearance), source in sources.items():
            accent = ImageColor.getrgb(colors[appearance])
            neutral = (0, 0, 0) if appearance == "light" else (255, 255, 255)
            if palette != "monochrome" and appearance == "light":
                neutral = (20, 24, 27)
            image = source if variant == "wordmark" and palette != "monochrome" else recolor(
                source, accent, neutral, palette == "monochrome"
            )
            family["variants"].setdefault(variant, {})[appearance] = save(
                image, f"{palette}/{variant}-on-{appearance}.webp", lossless=True, method=6
            )

    emblem = sources["emblem", "light"]
    for name, size, options in (
        ("favicon.ico", 64, {"sizes": [(16, 16), (32, 32), (48, 48), (64, 64)]}),
        ("icon-192.png", 192, {}),
        ("apple-touch-icon.png", 180, {}),
    ):
        mark = emblem.copy()
        mark.thumbnail((round(size * 0.84), round(size * 0.84)), Image.Resampling.LANCZOS)
        icon = Image.new("RGBA", (size, size))
        icon.paste(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
        manifest["appIcons"][name] = save(icon, f"app-icons/{name}", **options)

    (BRAND / "manifest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    main()
