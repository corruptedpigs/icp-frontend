# Images

The site is a static export with `images.unoptimized: true`, so **what is in `public/` is exactly what visitors download**. `next/image` does not resize or convert anything. Optimise every image before committing it.

## Rules

1. **Use WebP** for photos, artwork and backgrounds, including those with transparency.
2. **Size to the display.** Export at no more than 2× the largest CSS size the image is shown at.
3. **Quality 80**, metadata stripped.
4. **Two sizes for enlargeable images.** A small file for the page and a large one loaded only when opened, as in `public/cards/` and `public/cards/large/` (see `CardCarousel.jsx`).
5. **Optimise before the first commit.** Git keeps every version, so a large file stays in the history after you replace it.
6. **Start from the original.** Re-encoding an already compressed file loses quality each time.
7. **Serve from `public/`**, not from external URLs. Name files in lowercase with hyphens.

Keep PNG or JPEG for favicons, social share images (`og:image`, Twitter card) and the token logos (see [ui.md](./ui.md#token-logos)). Keep SVG for vector art.

## Size guide

| Use | Dimensions | Aim for |
|---|---|---|
| Full-screen background | up to 1920px wide | under 150 KB |
| Card, enlarged | 600×900 | under 110 KB |
| Card or thumbnail | 200×300 | under 15 KB |
| Avatar | 2× its displayed size | under 25 KB |

These are targets, not hard limits. Detailed artwork may need more.

## How to optimise

You need [ImageMagick](https://imagemagick.org) 7 (`magick`).

One image, keeping it within 1920px (`>` means only shrink, never enlarge):

```sh
magick source.png -auto-orient -resize '1920x1920>' -strip -quality 80 -define webp:method=6 public/name.webp
```

A card in both sizes:

```sh
magick source.png -resize '600x900>' -strip -quality 80 -define webp:method=6 public/cards/large/name.webp
magick source.png -resize '200x300>' -strip -quality 80 -define webp:method=6 public/cards/name.webp
```

A whole folder of originals:

```sh
for f in originals/*.{png,jpg,jpeg}(N); do   # zsh; in bash run `shopt -s nullglob` and drop (N)
  magick "$f" -auto-orient -resize '1920x1920>' -strip -quality 80 -define webp:method=6 "public/images/${${f:t}:r}.webp"
done
```

In bash, write the output name as `"public/images/$(basename "${f%.*}").webp"`.

## Check before committing

```sh
magick identify -format '%f %wx%h %b\n' public/name.webp
```

- Compare it with the original by eye, especially gradients, dark areas and text.
- `-strip` removes the colour profile. If `magick identify -format '%[icc:description]' source.png` shows something other than sRGB, export the original as sRGB first, or colours will shift.
- If you changed the extension, update every reference: `grep -rn "name.png" app ui styles translations`. Then delete the old file.

## Not yet converted

Some existing files predate these rules. Examples of what conversion saves, with the commands above:

| File | Now | As WebP |
|---|---|---|
| `public/images/team/henrik.png` | 741 KB | 21 KB |
| `public/background.jpeg` | 557 KB | 107 KB |
| `public/images/games/NFTs/TRADER.png` | 506 KB | 50 KB |

To list the largest images:

```sh
find public -type f \( -name '*.png' -o -name '*.jp*g' -o -name '*.webp' \) -size +200k -exec ls -lhS {} +
```
