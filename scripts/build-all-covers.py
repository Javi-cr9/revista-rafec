"""
Download / prepare source images and apply premium editorial finish for all article covers.
"""
from __future__ import annotations

import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
COVERS_DIR = ROOT / 'web/public/assets/covers'
TARGET_SIZE = (1536, 1024)  # 3:2, matches la-tensio-migratoria-v3

# Wikimedia file titles (without "File:" prefix)
COVER_SOURCES: dict[str, dict] = {
    'dones-bandolers-i-societat-presencia-femenina-en-el-context-del-bandolerisme-catala-xvi-xvii': {
        'local_src': 'cover-dones-bandolers-src.jpg',
        'out': 'cover-dones-bandolers-v3.jpg',
    },
    'la-pobresa-i-lassistencia-als-pobres-a-la-catalunya-baixmedieval-una-mirada-rural': {
        'wiki': 'Domenico di bartolo, governo degli infermi, 1440-41, 08.jpg',
        'out': 'cover-la-pobresa-medieval-v3.jpg',
    },
    'el-cinema-com-a-eina-de-reproduccio-de-les-relacions-de-poder': {
        'local_src': 'cover-el-cinema-src.jpg',
        'out': 'cover-el-cinema-v3.jpg',
    },
    'noves-formes-desclavituds-modernes-neocolonialisme-extractivisme-i-austeritat': {
        'wiki': 'Women tin miners in Perak, late 19th century.jpg',
        'out': 'cover-noves-formes-esclavitud-v3.jpg',
    },
    'laltra-cara-del-feixisme-italia-el-colonialisme-africa': {
        'wiki': 'Piazza 28 Ottobre, Bengasi.jpg',
        'out': 'cover-feixisme-italia-africa-v3.jpg',
    },
    'sota-vigilancia-vida-quotidiana-experiencies-concentracionaries-i-resistencia-a-les-new-village-de-malaisia-1948-1955': {
        'wiki': 'New Village in Malaya, 1950s.jpg',
        'out': 'cover-sota-vigilancia-malaisia-v3.jpg',
    },
    'la-concepcio-de-la-pobresa-al-segle-xvi-sacralitzacio-dessacralitzacio-i-assistencia': {
        'wiki': 'Saint Elizabeth of Hungary bringing food for the inmates of Wellcome V0017200.jpg',
        'out': 'cover-concepcio-pobresa-xvi-v3.jpg',
    },
    'entrevista-a-marcus-rediker-el-sentit-de-la-historia-des-de-baix': {
        'wiki': 'Hongkong dock workers 1890.jpg',
        'out': 'cover-entrevista-rediker-v3.jpg',
    },
}


def wiki_download_url(filename: str, width: int = 1920) -> str:
    title = f'File:{filename}'
    params = urllib.parse.urlencode({
        'action': 'query',
        'titles': title,
        'prop': 'imageinfo',
        'iiprop': 'url',
        'iiurlwidth': str(width),
        'format': 'json',
    })
    req = urllib.request.Request(
        f'https://commons.wikimedia.org/w/api.php?{params}',
        headers={'User-Agent': 'RafecCoverBot/1.0 (revista-rafec; educational)'},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode())
    pages = data['query']['pages']
    page = next(iter(pages.values()))
    if 'imageinfo' not in page:
        raise RuntimeError(f'No imageinfo for {filename}: {page}')
    info = page['imageinfo'][0]
    return info.get('thumburl') or info['url']


def download(url: str, dest: Path, retries: int = 5) -> None:
    headers = {'User-Agent': 'RafecCoverBot/1.0 (revista-rafec; educational)'}
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=120) as resp:
                dest.write_bytes(resp.read())
            return
        except urllib.error.HTTPError as exc:
            if exc.code == 429 and attempt < retries - 1:
                wait = 8 * (attempt + 1)
                print(f'rate limited, waiting {wait}s...')
                time.sleep(wait)
                continue
            raise


def crop_cover(img: Image.Image, size: tuple[int, int] = TARGET_SIZE) -> Image.Image:
    target_w, target_h = size
    target_ratio = target_w / target_h
    w, h = img.size
    src_ratio = w / h
    if src_ratio > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        img = img.crop((left, 0, left + new_w, h))
    else:
        new_h = int(w / target_ratio)
        top = (h - new_h) // 2
        img = img.crop((0, top, w, top + new_h))
    return img.resize(size, Image.Resampling.LANCZOS)


def prepare_source(src_path: Path, prepared: Path) -> None:
    img = Image.open(src_path).convert('RGB')
    img = crop_cover(img)
    prepared.parent.mkdir(parents=True, exist_ok=True)
    img.save(prepared, format='JPEG', quality=95)
    print(f'prepared -> {prepared}')


def update_site_data() -> None:
    slug_to_cover = {
        slug: f'/assets/covers/{cfg["out"]}'
        for slug, cfg in COVER_SOURCES.items()
    }
    slug_to_cover['la-tensio-migratoria-explica-la-societat-catalana'] = (
        '/assets/covers/cover-la-tensio-migratoria-v3.jpg'
    )

    for rel in ('web/src/content/site-index.json', 'web/src/content/site-data.json'):
        path = ROOT / rel
        data = json.loads(path.read_text(encoding='utf-8'))
        for article in data['articles']:
            if article['slug'] in slug_to_cover:
                article['coverImage'] = slug_to_cover[article['slug']]
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'updated {rel}')


def apply_premium_finish(src: Path, dst: Path) -> None:
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        'premium_cover_finish',
        ROOT / 'scripts' / 'premium-cover-finish.py',
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.premium_cover_finish(src, dst)


def main() -> None:
    COVERS_DIR.mkdir(parents=True, exist_ok=True)

    for slug, cfg in COVER_SOURCES.items():
        out = COVERS_DIR / cfg['out']
        prepared = COVERS_DIR / cfg['out'].replace('-v3.jpg', '-src-v3.jpg')

        if out.exists() and prepared.exists():
            print(f'skip {slug}: already built')
            continue

        if 'wiki' in cfg:
            url = wiki_download_url(cfg['wiki'])
            raw = COVERS_DIR / f'_raw-{slug[:40]}.jpg'
            print(f'downloading {cfg["wiki"]}...')
            download(url, raw)
            prepare_source(raw, prepared)
            raw.unlink(missing_ok=True)
            time.sleep(4)
        elif 'local_src' in cfg:
            src = COVERS_DIR / cfg['local_src']
            if not src.exists():
                print(f'SKIP {slug}: missing {src}')
                continue
            prepare_source(src, prepared)
        else:
            print(f'SKIP {slug}: no source')
            continue

        apply_premium_finish(prepared, out)

    update_site_data()
    print('done.')


if __name__ == '__main__':
    main()
