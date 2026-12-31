#!/usr/bin/env python3
"""Membuat assets/sbs/ dari file Android. Teks disalin persis. Butuh Pillow.
Pakai: python tools/convert_sbs.py <folder berisi SunnahScreen.java, sbs_seed.json, sbs_seed_images, sbs_checklist_intro.webp> <gambar buang air kecil>
"""
import hashlib, io, json, re, shutil, sys
from pathlib import Path
from PIL import Image

SRC, PIPIS = Path(sys.argv[1]), Path(sys.argv[2])
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'sbs'
java = (SRC / 'SunnahScreen.java').read_text(encoding='utf-8')
seed = json.loads((SRC / 'sbs_seed.json').read_text(encoding='utf-8'))
pref = seed['preferences']
S = r'"((?:[^"\\]|\\.)*)"'
text = lambda s: json.loads('"' + s + '"')
find = lambda pattern: text(re.search(pattern, java).group(1))

tasks = [{'id': m[1], 'level': int(m[3]), 'title': text(m[4]), 'detail': text(m[5]), 'source': text(m[6])}
         for m in re.finditer(r'new SunnahTask\(' + f'{S},{S},(\\d),{S},{S},{S},', java)]
tasks += [{'id': t['id'], 'level': int(t['level']), 'title': t['title'], 'detail': t['detail'], 'source': t['source']}
          for t in json.loads(pref['sunnah_custom_tasks'])]
tasks = [t for t in tasks if t['id'] not in json.loads(pref['sunnah_deleted_tasks'])]

shutil.rmtree(OUT, ignore_errors=True)
(OUT / 'img').mkdir(parents=True)


def webp(source, width):
    im = Image.open(source)
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    data = io.BytesIO()
    im.save(data, 'WEBP', quality=82, method=6)
    name = hashlib.sha1(data.getvalue()).hexdigest()[:16] + '.webp'
    (OUT / 'img' / name).write_bytes(data.getvalue())
    return name


# Gambar lama buang air kecil (milik pihak lain) diganti gambar pemilik proyek; wake_dua tidak dipakai.
images = {i['key'].replace('sunnah_image_', ''): i['asset'] for i in seed['images']}
for t in tasks:
    key = 'sunnah_edit_%s_' % t['id']
    for field in ('title', 'detail', 'source'):
        t[field] = pref.get(key + field, t[field])
    t['links'] = json.loads(pref.get(key + 'links', '[]'))
    t['comment'] = pref.get('sunnah_comment_' + t['id'], '')
    if t['id'] == 'user_toilet_position':
        t['image'] = webp(PIPIS, 900)
    elif t['id'] in images:
        t['image'] = webp(SRC / images[t['id']], 1200)

orders = []
for level in range(3):
    visible = [t['id'] for t in tasks if t['level'] <= level]
    orders.append(sorted(visible, key=lambda i: (pref.get('sunnah_edit_%s_order_%d' % (i, level), visible.index(i) + 1), visible.index(i))))

weekly = {name: find(r'SBS_%s_ID="([^"]+)"' % key) for name, key in
          [('puasa', 'FASTING'), ('selawat', 'SHALAWAT'), ('jumat', 'JUMMAH_PRAYER'), ('doa', 'FRIDAY_DUA')]}
data = {'tasks': tasks, 'orders': orders, 'weekly': weekly, 'text': {
    'welcome': find(r'SBS_WELCOME_TEXT=' + S),
    'gender': find(r'pickMsg=host\.txt\(' + S),
    'note': find(r'host\.txt\("(Note: (?:[^"\\]|\\.)*)"'),
    'reset': find(r'String message=' + S)}}
(OUT / 'tasks.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
shutil.copy(SRC / 'sbs_checklist_intro.webp', OUT / 'intro.webp')
print('Tugas: %d | urutan: %s | gambar: %d' % (len(tasks), [len(o) for o in orders], len(list((OUT / 'img').iterdir()))))
