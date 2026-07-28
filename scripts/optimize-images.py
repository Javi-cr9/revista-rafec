"""
Shrink image assets without changing pixel dimensions.
- Removes unused/orphan files
- Converts photographic PNG heroes to high-quality JPEG
- Recompresses JPEGs in place when smaller
- Optimizes PNG logos (keeps alpha)
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'web/public/assets'
WEB = ROOT / 'web'

ORPHANS = [
    'covers/WhatsApp-Image-2026-07-18-at-09.42.16.jpeg',
    'covers/WhatsApp-Image-2026-07-09-at-19.31.20.jpeg',
    'covers/WhatsApp-Image-2026-07-03-at-09.48.06.jpeg',
    'covers/WhatsApp-Image-2026-06-19-at-17.54.38.jpeg',
    'covers/WhatsApp-Image-2026-06-12-at-11.15.31.jpeg',
    'covers/WhatsApp-Image-2026-06-04-at-17.24.17.jpeg',
    'covers/WhatsApp-Image-2026-05-29-at-09.08.24.jpeg',
    'covers/WhatsApp-Image-2026-05-22-at-17.11.37-1.jpeg',
    'covers/WhatsApp-Image-2026-07-25-at-09.36.33.jpeg',
    'covers/cover-la-tensio-migratoria-v1.png',
    'covers/cover-la-tensio-migratoria-historic.jpg',
    'covers/cover-la-tensio-migratoria-period-v2.jpg',
    'covers/cover-la-tensio-migratoria-period-v2-src.jpg',
    'covers/cover-la-tensio-migratoria-src-v3.jpg',
    'covers/cover-dones-bandolers-src.jpg',
    'covers/cover-el-cinema-src.jpg',
    'visuals/hero-section-women.png',
    'visuals/hero-section-migration.png',
    'images/RAFEC-n.1.pdf',
    'brand/Diseno-sin-titulo-2-edited-1.png',
    'brand/WhatsApp-Image-2025-12-16-at-09.31.36.jpeg',
]

# Glob patterns for intermediate cover sources
ORPHAN_GLOBS = [
    'covers/cover-*-src-v3.jpg',
    'covers/cover-*-src.jpg',
    'visuals/*-test-q*.jpg',
]

JPEG_QUALITY = 88
JPEG_QUALITY_COVER = 86


def file_size(path: Path) -> int:
    return path.stat().st_size if path.exists() else 0


def fmt_mb(n: int) -> str:
    return f'{n / 1024 / 1024:.2f} MB'


def flatten_rgb(img: Image.Image) -> Image.Image:
    if img.mode in ('RGBA', 'LA', 'PA'):
        bg = Image.new('RGB', img.size, (250, 247, 242))
        bg.paste(img, mask=img.split()[-1])
        return bg
    return img.convert('RGB')


def save_jpeg(img: Image.Image, path: Path, quality: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(
        path,
        format='JPEG',
        quality=quality,
        optimize=True,
        progressive=True,
    )


def recompress_jpeg(path: Path, quality: int = JPEG_QUALITY) -> tuple[int, int]:
    before = file_size(path)
    img = Image.open(path)
    if img.mode != 'RGB':
        img = flatten_rgb(img)
    w, h = img.size
    tmp = path.with_suffix(path.suffix + '.tmp')
    save_jpeg(img, tmp, quality)
    after = file_size(tmp)
    if after < before * 0.98:
        tmp.replace(path)
        return before, after
    tmp.unlink(missing_ok=True)
    return before, before


def convert_png_to_jpeg(path: Path, quality: int = JPEG_QUALITY) -> Path | None:
    if not path.exists():
        return None
    before = file_size(path)
    img = flatten_rgb(Image.open(path))
    out = path.with_suffix('.jpg')
    save_jpeg(img, out, quality)
    after = file_size(out)
    if after < before:
        path.unlink()
        print(f'  png->jpg {path.name}: {fmt_mb(before)} -> {fmt_mb(after)}')
        return out
    out.unlink(missing_ok=True)
    return None


def optimize_png(path: Path) -> tuple[int, int]:
    before = file_size(path)
    img = Image.open(path)
    tmp = path.with_suffix(path.suffix + '.tmp')
    img.save(tmp, format='PNG', optimize=True, compress_level=9)
    after = file_size(tmp)
    if after < before:
        tmp.replace(path)
        return before, after
    tmp.unlink(missing_ok=True)
    return before, before


def collect_references() -> set[str]:
    refs: set[str] = set()
    pattern = re.compile(r'/assets/[^\s"\'>)]+')
    for base, _, files in (WEB / 'src').walk():
        if 'node_modules' in base.parts:
            continue
        for name in files:
            if not name.endswith(('.ts', '.tsx', '.json', '.css', '.html', '.mjs')):
                continue
            text = (base / name).read_text(encoding='utf-8', errors='ignore')
            refs.update(m.split('?')[0] for m in pattern.findall(text))
    return refs


def patch_paths(old_suffix: str, new_suffix: str) -> None:
    for path in WEB.rglob('*'):
        if not path.is_file():
            continue
        if path.suffix not in ('.ts', '.tsx', '.json', '.css', '.html', '.mjs'):
            continue
        if 'node_modules' in path.parts or 'dist' in path.parts:
            continue
        text = path.read_text(encoding='utf-8')
        if old_suffix not in text:
            continue
        path.write_text(text.replace(old_suffix, new_suffix), encoding='utf-8')
        print(f'  patched {path.relative_to(ROOT)}')


def delete_orphans() -> int:
    removed = 0
    for rel in ORPHANS:
        path = ASSETS / rel
        if path.exists():
            size = file_size(path)
            path.unlink()
            removed += size
            print(f'  deleted orphan {rel} ({fmt_mb(size)})')
    for pattern in ORPHAN_GLOBS:
        for path in ASSETS.glob(pattern):
            size = file_size(path)
            path.unlink()
            removed += size
            print(f'  deleted orphan {path.relative_to(ASSETS)} ({fmt_mb(size)})')
    return removed


def main() -> None:
    total_before = sum(f.stat().st_size for f in ASSETS.rglob('*') if f.is_file())
    print(f'assets before: {fmt_mb(total_before)}')

    print('\n[1] Removing orphans...')
    delete_orphans()

    print('\n[2] Converting photographic PNGs in visuals/...')
    png_conversions: list[tuple[str, str]] = []
    for png in sorted((ASSETS / 'visuals').glob('*.png')):
        out = convert_png_to_jpeg(png, JPEG_QUALITY)
        if out:
            png_conversions.append((f'/assets/visuals/{png.name}', f'/assets/visuals/{out.name}'))

    # hero-legal was missing — point to about hero after conversion
    legal_jpg = ASSETS / 'visuals' / 'hero-legal.jpg'
    about_jpg = ASSETS / 'visuals' / 'hero-about.jpg'
    if not legal_jpg.exists() and about_jpg.exists():
        import shutil
        shutil.copy2(about_jpg, legal_jpg)
        print('  created hero-legal.jpg from hero-about.jpg')

    print('\n[3] Patching .png -> .jpg references...')
    for old, new in png_conversions:
        patch_paths(old, new)
    patch_paths('/assets/visuals/hero-legal.png', '/assets/visuals/hero-legal.jpg')
    patch_paths('/assets/images/RAFEC-n.1.pdf', '/assets/pdfs/RAFEC-n.1.pdf')

    print('\n[4] Recompressing JPEGs...')
    saved = 0
    for folder in ('covers', 'avatars', 'images', 'visuals', 'brand'):
        dir_path = ASSETS / folder
        if not dir_path.exists():
            continue
        for path in sorted(dir_path.rglob('*.jp*g')):
            if path.suffix.lower() not in ('.jpg', '.jpeg'):
                continue
            q = JPEG_QUALITY_COVER if 'covers' in path.parts else JPEG_QUALITY
            before, after = recompress_jpeg(path, q)
            if after < before:
                saved += before - after
                print(f'  jpeg {path.relative_to(ASSETS)}: {fmt_mb(before)} -> {fmt_mb(after)}')

    print('\n[5] Optimizing PNG logos...')
    for path in sorted((ASSETS / 'brand').glob('*.png')):
        before, after = optimize_png(path)
        if after < before:
            print(f'  png {path.name}: {fmt_mb(before)} -> {fmt_mb(after)}')

    print('\n[6] Removing duplicate PNGs where JPG exists...')
    dup_removed = 0
    for png in sorted(ASSETS.rglob('*.png')):
        jpg = png.with_suffix('.jpg')
        if jpg.exists() and png.parent.name == 'visuals':
            size = file_size(png)
            png.unlink()
            dup_removed += size
            print(f'  removed duplicate {png.relative_to(ASSETS)} ({fmt_mb(size)})')

    total_after = sum(f.stat().st_size for f in ASSETS.rglob('*') if f.is_file())
    print(f'\nassets after: {fmt_mb(total_after)} (saved {fmt_mb(total_before - total_after)})')


if __name__ == '__main__':
    main()
