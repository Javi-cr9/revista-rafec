"""Subtle archival film finish — keeps photo intact, adds period authenticity."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter


def archival_finish(src: Path, dst: Path) -> None:
    img = Image.open(src).convert('RGB')
    w, h = img.size

    # Gentle contrast like press print
    img = ImageEnhance.Contrast(img).enhance(1.04)
    img = ImageEnhance.Brightness(img).enhance(0.98)

    # Fine film grain
    arr = np.array(img, dtype=np.float32)
    rng = np.random.default_rng(42)
    grain = rng.normal(0, 4.5, arr.shape)
    arr = np.clip(arr + grain, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, 'RGB')

    # Soft vignette
    y = np.linspace(-1, 1, h)
    x = np.linspace(-1, 1, w)
    xv, yv = np.meshgrid(x, y)
    mask = np.clip(1 - 0.12 * (xv**2 + yv**2), 0.82, 1.0)
    arr = np.array(img, dtype=np.float32) * mask[..., np.newaxis]
    img = Image.fromarray(arr.astype(np.uint8), 'RGB')

    img = img.filter(ImageFilter.UnsharpMask(radius=0.8, percent=25, threshold=4))
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, format='JPEG', quality=94, optimize=True, subsampling=0)
    print(f'archival finish -> {dst}')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    src = root / 'web/public/assets/covers/cover-la-tensio-migratoria-period-v2-src.jpg'
    dst = root / 'web/public/assets/covers/cover-la-tensio-migratoria-period-v2.jpg'
    archival_finish(src, dst)