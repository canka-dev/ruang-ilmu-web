# CATATAN — Ruang Ilmu Web

Dokumen ini mencatat keadaan fitur dan aturan pengembangan berdasarkan paket Tahap 1D + pembaruan Beranda.

## Fitur yang sudah tersedia

- **Beranda**: tampilan Dark Emerald, ayat pilihan, pintasan menu, serta tombol **Lanjut baca Al-Qur'an** yang muncul setelah ada posisi baca tersimpan.
- **Al-Qur'an**: daftar 114 surah, pencarian surah, pembaca terjemahan Indonesia dan Inggris, pemilih ayat, ukuran teks, Normal/Justify, bookmark ayat, dan penyimpanan posisi baca. Data surah dimuat per berkas JSON dan surah yang sudah diambil dapat dibaca offline melalui cache.
- **Arti Bacaan Sholat (ABS)**: tab Latin, All, Arab, dan Mode Hafalan; tersedia offline.
- **Bookmark**: menyimpan dan menghapus bookmark ayat serta kisah; membuka bookmark ayat tidak mengubah posisi Lanjut baca.
- **Ruang Cerita**: daftar Kisah Nabi dari Markdown lokal, pencarian, penanda baca, timer baca, pengaturan ukuran dan perataan teks, serta bookmark kisah.
- **Backup/Restore**: penyimpanan lokal melalui IndexedDB; mencakup preferensi, bookmark, dan progres Kisah Nabi. Format backup lama tetap didukung.
- **PWA**: manifest, service worker, cache offline, dan layout responsif desktop/iPhone.

## Struktur file utama

```text
/
├── index.html                 # Struktur halaman dan komponen UI
├── styles.css                 # Tema Dark Emerald dan layout responsif
├── app.js                     # Navigasi, ABS, IndexedDB, Bookmark, Backup/Restore, Kisah Nabi
├── quran.js                   # Daftar/pembaca Al-Qur'an dan posisi Lanjut baca
├── sw.js                      # Cache PWA dan strategi offline
├── manifest.webmanifest       # Metadata PWA
├── CATATAN.md                 # Dokumen status dan aturan kerja
├── README.md                  # Petunjuk proyek
├── TEST-CHECKLIST.md          # Checklist pengujian
└── assets/
    ├── abs/                   # Materi ABS
    ├── quran/                 # index.json dan JSON per surah
    ├── kisah_nabi/            # Indeks, Markdown kisah, atribusi/lisensi
    ├── icons/                 # Ikon PWA
    └── home-verses.json       # Data ayat pilihan Beranda
```

## Aturan kerja

1. Gunakan HTML, CSS, dan JavaScript murni; tanpa framework, bundler, atau proses build.
2. Aplikasi tetap tanpa server aplikasi, login, analytics, dan tracking. Data pengguna disimpan lokal di IndexedDB.
3. Jangan mengubah project Android.
4. Teks Al-Qur'an, terjemahan, ABS, kisah, dan sumber konten harus diambil persis dari data sumber. Jangan mengetik ulang, mengarang, atau mengubah isi.
5. Jangan menambahkan aset atau konten yang izinnya belum jelas. Pertahankan atribusi dan lisensi yang menyertai sumber.
6. Data besar dimuat bertahap/per bagian; jangan memuat seluruh isi Al-Qur'an sekaligus.
7. Pertahankan kompatibilitas Backup/Restore lintas tahap. Perubahan skema IndexedDB harus menaikkan versi database dan melakukan migrasi tanpa menghapus data lama.
8. Setiap perubahan app shell harus menaikkan konstanta `CACHE` di `sw.js`. Service worker harus tetap mengaktifkan versi baru dan membersihkan cache lama secara otomatis.
9. Jangan mengubah ABS atau JSON Al-Qur'an ketika tugas tidak memerlukannya. Pada setiap paket, nyatakan file/folder yang harus dicentang untuk Commit dan yang harus dibiarkan tidak dicentang.
10. Setelah setiap tahap, sertakan ZIP, daftar file upload, cara deployment GitHub Pages, dan checklist tes perangkat.

## Belum dikerjakan

- **Hadits** — belum diimplementasikan.
- **Tafsir** — belum diimplementasikan.
- **Sains** — masih berstatus Segera hadir.
- **SBS (Sehari Bersama Sunnah)** — belum diimplementasikan.
- **Pencarian global** — kolom pencarian Beranda belum berfungsi; pencarian lintas Al-Qur'an, Hadits, Tafsir, dan kisah belum tersedia.

## Catatan pembaruan Beranda

Tombol **Lanjut baca Al-Qur'an** mengambil nilai `quranLastRead` dari IndexedDB. Tombol hanya tampil jika posisi baca tersedia. Membuka ayat melalui Bookmark tetap tidak mengubah posisi baca terakhir.
