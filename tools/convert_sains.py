#!/usr/bin/env python3
"""Mengubah ruang_ilmu_science_seed.zip menjadi assets/sains/ (kajian.json + img/*.jpg).

Pakai: python tools/convert_sains.py lokasi/ruang_ilmu_science_seed.zip
Teks tidak diubah; hanya alamat gambar di dalam teks yang diganti nama file .jpg.
Kajian Decipher Quran tidak disalin. assets/sains/ dibuat ulang seluruhnya,
jadi kajian yang sudah dihapus di APK ikut hilang.
"""
import hashlib, json, os, re, shutil, sqlite3, sys, tempfile, zipfile
sys.dont_write_bytecode = True
import build_manifest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'sains')
IMAGE = re.compile(r'(!\[[^\]\n]*\]\()([^\n]+?)(\)[ \t\r]*)$', re.M)
CERITA = {'kisah-nabi/kisah_lainnya': 'kisahLainnya', 'kisah-nabi/renungan': 'renungan'}


class Gagal(Exception):
    pass


def convert(seed, stage):
    with zipfile.ZipFile(seed) as z, tempfile.TemporaryDirectory() as tmp:
        names = set(z.namelist())
        if not {'manifest.json', 'user.db'} <= names:
            raise Gagal('ZIP ini tidak berisi manifest.json dan user.db.')
        manifest = json.loads(z.read('manifest.json').decode('utf-8'))
        if manifest.get('format') != 'RuangIlmuScienceSeed':
            raise Gagal('Ini bukan ruang_ilmu_science_seed.zip (format: %s).' % manifest.get('format'))
        entries = {i['uri']: i['entry'] for i in manifest['images']}
        os.makedirs(os.path.join(stage, 'img'))
        saved = {}

        def image(uri):
            if uri not in entries or entries[uri] not in names:
                raise Gagal('Ada gambar di teks yang tidak ada di ZIP: ' + uri[-40:])
            if uri not in saved:
                data = z.read(entries[uri])
                if data[:3] != b'\xff\xd8\xff':
                    raise Gagal('Gambar bukan JPEG: ' + entries[uri])
                # Nama dari isi gambar: gambar yang diganti otomatis mendapat nama baru.
                saved[uri] = hashlib.sha1(data).hexdigest()[:16] + '.jpg'
                with open(os.path.join(stage, 'img', saved[uri]), 'wb') as f:
                    f.write(data)
            return saved[uri]

        con = sqlite3.connect(z.extract('user.db', tmp))
        con.row_factory = sqlite3.Row
        groups = {'sains': [], 'kisahLainnya': [], 'renungan': []}
        skipped = []
        try:
            for n in con.execute('SELECT * FROM science_notes'):
                category = (n['category'] or '').strip()
                title = n['title_id'] or ''
                low = category.lower()
                if low.startswith('decipher'):
                    continue
                if low.startswith('kisah-nabi/') and low not in CERITA:
                    skipped.append('%s (kategori %s belum dikenal)' % (title, category))
                    continue
                if not title.strip() or not (n['content_id'] or '').strip():
                    skipped.append('ID %d (judul atau isi kosong)' % n['id'])
                    continue
                used = set()

                def swap(m):
                    used.add(m.group(2))
                    return m.group(1) + image(m.group(2)) + m.group(3)

                body = IMAGE.sub(swap, n['content_id'])
                body_en = IMAGE.sub(swap, n['content_en'] or '')
                q = lambda sql: con.execute(sql, (n['id'],)).fetchall()
                groups[CERITA.get(low, 'sains')].append({
                    'id': n['id'], 'title': title, 'category': category if low not in CERITA else '',
                    'status': n['status'] or '', 'body': body, 'bodyEn': body_en,
                    'refs': n['references_text'] or '',
                    'images': [image(r[0]) for r in q('SELECT image_uri FROM science_images WHERE note_id=? ORDER BY sort_order,id') if r[0] not in used],
                    'verses': [list(r) for r in q('SELECT surah_number,verse_start,verse_end FROM science_note_verses WHERE note_id=? ORDER BY sort_order,id') if 1 <= r[0] <= 114 and r[1] >= 1],
                    'hadiths': [{'collection': r[0], 'number': r[1], 'title': r[2]} for r in q('SELECT collection,reference_number,title FROM science_note_hadith_refs WHERE note_id=? ORDER BY sort_order,id')],
                })
        finally:
            con.close()
        if not groups['sains']:
            raise Gagal('Tidak ada kajian Sains di dalam ZIP.')
        for items in groups.values():
            items.sort(key=lambda a: (a['category'].lower(), a['title'].lower()))
        data = {'format': 'RuangIlmuWebSains', 'seedVersion': manifest.get('version'), **groups}
        with open(os.path.join(stage, 'kajian.json'), 'w', encoding='utf-8', newline='\n') as f:
            json.dump(data, f, ensure_ascii=False, indent=1)
        return data, len(os.listdir(os.path.join(stage, 'img'))), skipped


def main():
    if len(sys.argv) != 2 or not os.path.isfile(sys.argv[1]):
        raise Gagal('Seret file ruang_ilmu_science_seed.zip ke konversi-sains.bat.')
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    stage = OUT + '.baru'
    shutil.rmtree(stage, ignore_errors=True)
    try:
        data, images, skipped = convert(sys.argv[1], stage)
        shutil.rmtree(OUT, ignore_errors=True)
        if os.path.exists(OUT):
            raise Gagal('Folder assets\\sains sedang dipakai. Tutup program yang membukanya, lalu ulangi.')
        os.rename(stage, OUT)
    finally:
        shutil.rmtree(stage, ignore_errors=True)
    print('BERHASIL. Seed versi %s' % data['seedVersion'])
    print('Sains: %d | Kisah Lainnya: %d | Renungan: %d | Gambar: %d' % (
        len(data['sains']), len(data['kisahLainnya']), len(data['renungan']), images))
    for item in skipped:
        print('Dilewati:', item)
    build_manifest.build()


if __name__ == '__main__':
    try:
        main()
    except (Gagal, zipfile.BadZipFile, sqlite3.Error, ValueError, KeyError, OSError) as e:
        print('GAGAL:', e)
        sys.exit(1)
