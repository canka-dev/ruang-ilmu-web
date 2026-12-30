# Ruang Ilmu Web — Tahap 1A

Versi awal kerangka PWA, Beranda, dan Arti Bacaan Sholat (ABS). Dibuat dengan HTML, CSS, dan JavaScript murni tanpa framework maupun proses build.

## Isi
- Beranda Dark Emerald dengan ayat pilihan yang diambil langsung dari database `content.db` Android v202d (edisi terjemahan Indonesia Kemenag RI).
- ABS dengan empat tab: Latin, All, Arab, dan Mode Hafalan.
- PWA dengan Service Worker dan cache offline untuk shell serta seluruh data ABS.
- IndexedDB untuk menyiapkan penyimpanan data lokal; backup/restore JSON tersedia untuk data lokal aplikasi.
- Navigasi desktop sidebar dan navigasi mobile bawah (5 item).

## Jalankan lokal
Jalankan server statis sederhana dari folder ini (misalnya `python -m http.server 8000`), lalu buka `http://localhost:8000`. PWA dan Service Worker memerlukan localhost atau HTTPS; membuka `index.html` langsung sebagai file tidak mengaktifkan offline.

## Upload ke GitHub Pages
1. Buat repository GitHub baru, misalnya `ruang-ilmu-web`.
2. Ekstrak ZIP ini di komputer.
3. Buka repository → **Add file** → **Upload files**.
4. Unggah isi folder ini (bukan folder pembungkusnya), lalu **Commit changes**.
5. Buka **Settings → Pages**.
6. Pada **Build and deployment**, pilih **Deploy from a branch**.
7. Pilih branch `main` dan folder `/ (root)`, lalu **Save**.
8. Tunggu URL Pages muncul. Buka URL HTTPS tersebut di iPhone/laptop.
9. Di iPhone Safari: tombol Share → **Add to Home Screen**. Di desktop Chrome/Edge: gunakan ikon install pada address bar bila tersedia.

## Catatan Tahap 1A
- Al-Qur'an, Hadits, Tafsir, Sains, Bookmark, dan SBS belum diimplementasikan; menu terkait diberi status Segera hadir.
- Al-Qur'an nantinya mengikuti Android v202d: terjemahan saja, tanpa teks Arab.
- Tidak ada gambar eksternal atau aset berlisensi belum jelas yang disertakan.
- Teks ABS diambil dari `app/src/main/assets/pbs/` tanpa pengetikan ulang atau perubahan isi. Berkas sumber disalin apa adanya.
- Ayat pilihan diambil dari tabel `quran_translation` edisi 3 pada database Android. Metadata penerbit, sumber QuranEnc, versi `1.0.1-excel.1`, tautan ketentuan, atribusi, dan transcript sumber dipertahankan di `assets/home-verses.json`. Teks Arab Al-Qur'an tidak disertakan. Ketentuan penerbitan ulang: https://quranenc.com/en/home/about/terms.
- Tidak ada API key, token, analytics, login, atau server aplikasi.

## Checklist tes
Lihat `TEST-CHECKLIST.md`.


## Tahap 1D — Kisah Nabi
Menu Sains membuka Kisah Nabi saja. Data berasal dari Markdown lokal Android v202d dan tersedia offline setelah cache terpasang. Bookmark dan status baca Kisah Nabi tersimpan lokal serta ikut Backup/Restore.
