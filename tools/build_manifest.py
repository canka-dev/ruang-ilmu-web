#!/usr/bin/env python3
"""Membuat assets/search/manifest.json: daftar berkas pencarian beserta hash dan ukurannya."""
import gzip, hashlib, json, os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PATTERNS = ['quran/surah-*.json', 'tafsir/*.json', 'hadits/bukhari-*.json', 'hadits/muslim-*.json',
            'sains/kajian.json', 'kisah_nabi/*.md']


def build():
    files = {}
    for pattern in PATTERNS:
        for path in sorted((ROOT / 'assets').glob(pattern)):
            if pattern.startswith('kisah') and path.name.isupper():
                continue
            if path.name == 'SOURCES-AND-RIGHTS.md':
                continue
            # CRLF disamakan agar hash sama di Windows dan GitHub.
            data = path.read_bytes().replace(b'\r\n', b'\n')
            files[path.relative_to(ROOT).as_posix()] = {
                'h': hashlib.sha1(data).hexdigest()[:12], 'g': len(gzip.compress(data, 6))}
    out = ROOT / 'assets' / 'search' / 'manifest.json'
    os.makedirs(out.parent, exist_ok=True)
    out.write_text(json.dumps({'files': files}, separators=(',', ':')) + '\n', encoding='utf-8', newline='\n')
    print('Daftar hash diperbarui: %d berkas.' % len(files))


if __name__ == '__main__':
    build()
