"""
Premium editorial finish for article cover photos.
Keeps photographic content intact; applies warm grade + archival polish.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter


def lerp(a: np.ndarray, b: np.ndarray, t: np.ndarray) -> np.ndarray:
    return a + (b - a) * t[..., np.newaxis]


def vignette(arr: np.ndarray, strength: float = 0.16) -> np.ndarray:
    h, w = arr.shape[:2]
    y = np.linspace(-1, 1, h)
    x = np.linspace(-1, 1, w)
    xv, yv = np.meshgrid(x, y)
    mask = np.clip(1 - strength * (xv**2 + yv**2), 0.78, 1.0)
    return np.clip(arr * mask[..., np.newaxis], 0, 255)


def premium_cover_finish(src: Path, dst: Path) -> None:
    img = Image.open(src).convert('RGB')
    gray = np.array(img.convert('L'), dtype=np.float32) / 255.0

    # Warm editorial duotone (Ràfec palette)
    shadow = np.array([0.09, 0.06, 0.05])
    mid = np.array([0.42, 0.30, 0.17])
    highlight = np.array([0.97, 0.95, 0.90])

    t = gray
    low = np.clip(t * 2.1, 0, 1)
    high = np.clip((t - 0.32) / 0.68, 0, 1)
    rgb = lerp(lerp(shadow, mid, low), highlight, high * 0.82 + t * 0.18)
    out = Image.fromarray((rgb * 255).astype(np.uint8), 'RGB')

    out = ImageEnhance.Contrast(out).enhance(1.10)
    out = ImageEnhance.Brightness(out).enhance(1.01)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=38, threshold=4))

    arr = np.array(out, dtype=np.float32)
    rng = np.random.default_rng(7)
    arr = np.clip(arr + rng.normal(0, 3.2, arr.shape), 0, 255)
    arr = vignette(arr, strength=0.14)
    out = Image.fromarray(arr.astype(np.uint8), 'RGB')

    # Subtle paper warmth in highlights
    paper = Image.new('RGB', out.size, (252, 248, 242))
    out = Image.blend(out, paper, 0.05)

    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst, format='JPEG', quality=86, optimize=True, progressive=True, subsampling=2)
    print(f'premium finish -> {dst}')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    src = root / 'web/public/assets/covers/cover-la-tensio-migratoria-src-v3.jpg'
    dst = root / 'web/public/assets/covers/cover-la-tensio-migratoria-v3.jpg'
    if len(sys.argv) >= 3:
        src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    premium_cover_finish(src, dst)
