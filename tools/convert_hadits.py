#!/usr/bin/env python3
"""Ekspor HANYA tabel hadits dari content.db ke assets/hadits/. Teks tidak diubah.

Pakai: python tools/convert_hadits.py lokasi/content.db
"""
import hashlib, json, os, shutil, sqlite3, sys

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'hadits')
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode('utf-8')


def ranges(ids):
    out = []
    for i in ids:
        if out and i == out[-1][1] + 1:
            out[-1][1] = i
        else:
            out.append([i, i])
    return out


def main():
    if len(sys.argv) != 2 or not os.path.isfile(sys.argv[1]):
        sys.exit('Pakai: python tools/convert_hadits.py lokasi/content.db')
    # Nama kitab Indonesia dari HadithBooks.java (APK).
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hadith_books.json'), encoding='utf-8') as f:
        names = json.load(f)
    con = sqlite3.connect(sys.argv[1])
    q = lambda sql, *a: con.execute(sql, a).fetchall()
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    index = {'format': 'RuangIlmuWebHadits', 'collections': []}
    for cid, name in q('SELECT collection_id,collection_name FROM hadith_collection ORDER BY collection_id'):
        key = 'muslim' if name.endswith('Muslim') else 'bukhari'
        editions, texts = [], {}
        for eid, lang, author, url, version in q(
                "SELECT edition_id,language_code,author,source_url,source_version FROM text_edition "
                "WHERE content_type='hadith_translation' AND title LIKE ? ORDER BY language_code DESC", name + ' %'):
            editions.append({'lang': lang, 'translator': author or '', 'url': url, 'version': version})
            texts[lang] = dict(q('SELECT hadith_id,translation_text FROM hadith_translation WHERE edition_id=?', eid))
        books = {}
        for hid, ref, number, chapter in q('SELECT hadith_id,reference_number,arabic_number,chapter_title FROM hadith WHERE collection_id=? ORDER BY hadith_id', cid):
            idn, en = texts['id'].get(hid) or '', texts['en'].get(hid) or ''
            # Terpotong di sumber: teks sangat panjang yang berhenti di tengah kata.
            cut = 1 if len(idn) >= 16000 and idn.rstrip()[-1].isalnum() else 0
            # 'i' = hadits pembukaan Muslim yang tidak punya arabic_number.
            books.setdefault(chapter or '', []).append([hid, number or 'i' + ref, idn, en, cut])
        entry = {'key': key, 'name': name, 'editions': editions, 'books': []}
        for n, (title, rows) in enumerate(books.items(), 1):
            data = dump(rows)
            # Nama mengikuti isi, sehingga simpanan offline tidak pernah basi.
            file = '%s-%02d-%s.json' % (key, n, hashlib.sha1(data).hexdigest()[:8])
            with open(os.path.join(OUT, file), 'wb') as f:
                f.write(data)
            entry['books'].append({'file': file, 'title': title, 'label': names.get(title.strip(), title.strip()), 'ids': ranges([r[0] for r in rows]), 'numbers': [r[1] for r in rows]})
        index['collections'].append(entry)
        print(name, len(books), 'kitab,', sum(map(len, books.values())), 'hadits,',
              sum(r[4] for b in books.values() for r in b), 'ditandai terpotong')
    with open(os.path.join(OUT, 'index.json'), 'wb') as f:
        f.write(dump(index))


if __name__ == '__main__':
    main()
