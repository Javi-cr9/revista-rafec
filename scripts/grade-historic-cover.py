"""
Color-grade a historic cover photo without altering its content.
Maps luminance to the Ràfec editorial palette (warm ink → cream/gold).
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter


def lerp(a: np.ndarray, b: np.ndarray, t: np.ndarray) -> np.ndarray:
    return a + (b - a) * t[..., np.newaxis]


def vignette(arr: np.ndarray, strength: float = 0.22) -> np.ndarray:
    h, w = arr.shape[:2]
    y = np.linspace(-1, 1, h)
    x = np.linspace(-1, 1, w)
    xv, yv = np.meshgrid(x, y)
    mask = 1 - strength * (xv**2 + yv**2)
    mask = np.clip(mask, 0.72, 1.0)
    return np.clip(arr * mask[..., np.newaxis], 0, 255)


def grade_cover(src: Path, dst: Path) -> None:
    img = Image.open(src).convert('RGB')
    w, h = img.size

    # Preserve structure: grade from luminance only
    gray = np.array(img.convert('L'), dtype=np.float32) / 255.0

    # Editorial palette — warm cinematic (hero-section-migracions)
    shadow = np.array([0.10, 0.07, 0.05])       # warm ink
    mid = np.array([0.45, 0.32, 0.18])          # amber midtones
    highlight = np.array([0.96, 0.94, 0.88])    # cream paper

    t = gray
    low = np.clip(t * 2.2, 0, 1)
    high = np.clip((t - 0.35) / 0.65, 0, 1)
    rgb = lerp(lerp(shadow, mid, low), highlight, high * 0.85 + t * 0.15)

    out = Image.fromarray((rgb * 255).astype(np.uint8), 'RGB')

    # Gentle polish — quality, not content change
    out = ImageEnhance.Contrast(out).enhance(1.06)
    out = ImageEnhance.Brightness(out).enhance(1.02)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=45, threshold=3))

    graded = np.array(out, dtype=np.float32)
    graded = vignette(graded, strength=0.18)
    out = Image.fromarray(graded.astype(np.uint8), 'RGB')

    # Subtle warm lift on highlights (paper tone)
    paper = Image.new('RGB', (w, h), (250, 247, 242))
    out = Image.blend(out, paper, 0.04)

    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst, format='JPEG', quality=93, optimize=True, subsampling=0)
    print(f'graded -> {dst}')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    src = root / 'web/public/assets/covers/WhatsApp-Image-2026-07-25-at-09.36.33.jpeg'
    dst = root / 'web/public/assets/covers/cover-la-tensio-migratoria-historic.jpg'
    if len(sys.argv) >= 3:
        src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    grade_cover(src, dst)
