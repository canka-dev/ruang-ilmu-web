# Checklist Pengujian Tahap 1A

## Laptop (Chrome / Edge / Firefox)
- [ ] Beranda terbuka tanpa error.
- [ ] Sidebar tampil dan navigasi Home / ABS berfungsi.
- [ ] Ayat pilihan dan tombol Acak menampilkan teks terjemahan dari database Android.
- [ ] Tab Latin menampilkan teks Latin dan heading sesuai `latin.md`.
- [ ] Tab All menampilkan Latin, arti, dan teks Arab dari `both.md` + `arab.md`.
- [ ] Tab Arab hanya menampilkan heading dan teks Arab.
- [ ] Mode Hafalan: Latin tampil lebih dahulu; tombol Arti/Latin mengatur teks yang ditutup; ketuk bacaan membuka/tutup; Buka semua berfungsi.
- [ ] Tidak ada scroll horizontal.
- [ ] Backup menghasilkan file JSON; Restore menerima file backup yang valid dan menolak file yang salah.
- [ ] Setelah dibuka sekali secara online, reload saat offline tetap membuka shell dan konten ABS.
- [ ] PWA dapat dipasang dari browser yang mendukung instalasi.

## iPhone (Safari)
- [ ] Tidak ada sidebar; header mobile dan navigasi bawah 5 item tampil.
- [ ] Kartu Beranda tersusun satu kolom.
- [ ] Empat tab ABS terlihat bersamaan tanpa geser samping.
- [ ] Teks Arab RTL terbaca dan tidak terpotong.
- [ ] Mode Hafalan berfungsi dengan ketukan.
- [ ] Tidak ada scroll horizontal pada Beranda maupun ABS.
- [ ] Setelah dibuka online, aktifkan Airplane Mode lalu buka ulang PWA; shell dan ABS tetap tersedia.
- [ ] Share → Add to Home Screen berhasil.
- [ ] Backup dan Restore dapat diakses dari menu Lainnya.

## Catatan verifikasi
- Pengujian visual aktual di iPhone fisik belum dilakukan oleh pembuat paket; mohon jalankan checklist pada perangkat target.
- Cache offline PWA memerlukan kunjungan HTTPS pertama agar Service Worker terpasang dan mengunduh berkas.


## Tahap 1D — Kisah Nabi
- [ ] Menu Sains membuka daftar Kisah Nabi.
- [ ] Pencarian menemukan judul kisah dan tombol X menghapus pencarian.
- [ ] Buka kisah, A-/A+, Normal/Justify berfungsi.
- [ ] Kembali ke daftar mempertahankan pencarian dan posisi scroll.
- [ ] Timer berhenti saat keluar layar / tab tersembunyi.
- [ ] Status sudah dibaca muncul setelah cakupan dan durasi terpenuhi.
- [ ] Bookmark kisah dapat disimpan, dibuka, dan dihapus.
- [ ] Backup baru memuat status baca dan bookmark kisah.
- [ ] Restore backup lama tanpa data Kisah Nabi tetap berhasil.
- [ ] Kisah dapat dibuka offline setelah cache berhasil terisi.
- [ ] ABS dan Al-Qur’an tetap berfungsi.

# Checklist Pencarian Beranda (v10)
- [ ] Versi menampilkan 1f-v10.
- [ ] `2:152` menampilkan ayat dan tafsirnya; `baqarah` menampilkan nama surah.
- [ ] Pencarian pertama menampilkan perkiraan unduhan; progres berjalan; Batal menghentikan.
- [ ] Buka satu hasil dari tiap jenis, lalu Back: kembali ke hasil dan posisi gulir yang sama.
- [ ] Buka ayat dari hasil, tekan Berikutnya, lalu cek Lanjut baca: tidak berubah.
- [ ] Mode pesawat setelah unduhan selesai: hasil lengkap.
- [ ] Mode pesawat sebelum unduhan selesai: ada keterangan hasil belum lengkap.
- [ ] iPhone: cari kata umum (`nabi`) dengan semua jenis; aplikasi tidak memuat ulang sendiri.

# Checklist Traktir Kopi (v11)
- [ ] Versi menampilkan 1f-v11.
- [ ] Popup tidak muncul sendiri saat aplikasi dibuka.
- [ ] Tombol ada di Beranda desktop, dasar Beranda iPhone, dan menu Lainnya.
- [ ] Popup menampilkan teks yang sama dengan APK; "Nanti saja" menutupnya.
- [ ] "Buka Saweria" membuka saweria.co/canka di tab atau browser baru (cek juga aplikasi dari Layar Utama iPhone).
- [ ] Mode pesawat: muncul keterangan perlu internet dan tidak ada tab baru.
- [ ] Backup dan Restore tetap berfungsi.

# Checklist SBS (v12)
- [ ] Versi 1f-v12; SBS terbuka dari Beranda, sidebar, dan Lainnya.
- [ ] Sambutan, pilih gender, gambar intro, lalu checklist.
- [ ] Easy 11, Normal 18, Expert 27 tugas harian (Jumat dan hari puasa bertambah).
- [ ] Centang, tutup aplikasi, buka lagi: centang tetap.
- [ ] Setelah mencentang, ganti level: terkunci dan poin tidak berubah.
- [ ] Reset meminta konfirmasi.
- [ ] Backup, hapus data situs (atau perangkat lain), Restore: diminta pilih gender, centang dan poin kembali.
- [ ] Restore backup lama (sebelum v12) tidak mengubah progres SBS.

# Checklist Beranda HP (v13)
- [ ] Versi 1f-v13; urutan Beranda sesuai APK.
- [ ] Safari dan aplikasi Layar Utama: tidak ada yang terpotong notch atau toolbar.
- [ ] Huruf diperbesar: halaman bisa digulir, tidak terpotong.
- [ ] Gear membuka Lainnya (Restore dan versi ada).
- [ ] Enam item navigasi bawah membuka halaman yang benar.
- [ ] Cari, Lanjutkan Baca, Acak, Backup, Traktir Kopi berfungsi.
- [ ] Centang SBS lalu kembali ke Beranda: bar bertambah.
- [ ] Desktop tidak berubah.

# Checklist Option (v14)
- [ ] Gear membuka Option; "Kembali ke Home" dan Back berfungsi.
- [ ] Apa yang baru tampil; Skin dan gembok berkata "Segera hadir".
- [ ] Share app membuka menu bagikan iPhone.
- [ ] Backup di Beranda memberi pilihan Backup dan Restore; keduanya berfungsi.
- [ ] Nomor versi 1f-v14 di bawah Option.
- [ ] Desktop: Lainnya, Backup, dan Restore seperti sebelumnya.

# Checklist splash, intro, About (v15)
- [ ] Versi 1f-v15.
- [ ] Buka baru: splash ±2 detik, bisa diketuk; pindah halaman tidak memunculkannya lagi.
- [ ] Pengguna baru: intro setelah splash, tombol Skip muncul setelah 2,5 detik.
- [ ] Lihat intro lagi memutar ulang lalu kembali ke Option.
- [ ] About tampil lengkap; tautan terbuka; Back kembali ke Option.
- [ ] Desktop tidak berubah.

# Checklist v16
- [ ] About: "Baca keterangan transkrip" membuka dan menutup untuk dua terjemahan.
- [ ] Intro menampilkan kalimat offline yang baru, tidak terpotong.
- [ ] Option tanpa nomor versi; About menampilkan 1f-v16.

# Checklist privasi (v17)
- [ ] About menampilkan 1f-v17 dan tautan Kebijakan Privasi.
- [ ] Halaman privasi terbuka, juga saat mode pesawat.
- [ ] "Kembali" membawa ke About; "Kembali ke Option" lalu berfungsi.
- [ ] Di aplikasi Layar Utama iPhone, halaman tidak tertutup notch.

# Checklist v17a
- [ ] About menampilkan 1f-v17a.
- [ ] "Apa yang baru" memuat baris v17a.
- [ ] Halaman privasi tetap terbuka saat mode pesawat.

# Checklist v17b
- [ ] Desktop: tautan privasi di bawah sidebar; Kembali dan Back browser kembali ke halaman asal.
- [ ] HP: teks baru di About, Backup, dan Server; versi 1f-v17b.
- [ ] Halaman privasi terbuka saat offline.

# Checklist v18
- [ ] Desktop: urutan Ayat, Lanjut baca, Kajian; tanpa kartu menu dan Akses Cepat.
- [ ] Acak, ketuk kajian, Back ke Beranda.
- [ ] Offline: kartu tetap rapi walau gambar tidak ada.
- [ ] HP: Beranda tidak berubah.

# Checklist v18a
- [ ] Desktop: Akses Cepat berisi Skin; Alur Belajar tidak ada.
- [ ] Acak kajian tidak menampilkan Teori Penulis.
- [ ] HP: Beranda tidak berubah.

# Checklist v18b
- [ ] Desktop: motif tampil di kartu kajian; Acak bisa diklik.
- [ ] Gambar tanpa pita gelap dan tidak terpotong.
- [ ] HP: Beranda tidak berubah.

# Checklist v18c
- [ ] Acak Ayat: 6 ayat muncul semua sebelum terulang.
- [ ] Muat ulang: item terakhir tetap tampil.
- [ ] HP dan desktop; Back dari kajian menampilkan kajian yang sama.

# Checklist v18d
- [ ] Ketuk Ayat Pilihan membuka ayat; Back ke Beranda, ayat sama.
- [ ] Jelajah Acak online dan offline.
- [ ] Lanjut baca tidak berubah.

# Checklist v18e
- [ ] Versi 1f-v18e.
- [ ] Satu putaran Acak: 29 ayat, tanpa 13:28, ada 16:128.

# Checklist v22a
- [ ] Versi 1f-v22a.
- [ ] 2:282 dan 2 : 282 membuka Al-Baqarah 282 (Enter dan ketuk).
- [ ] 115:1 dan 2:300 menampilkan pesan.
- [ ] Pencarian nama/arti tetap.
- [ ] Pencarian kisah hanya satu ×.

# Checklist v22b
- [ ] Versi 1f-v22b.
- [ ] Buka ayat lewat 2:282, Berikutnya, muat ulang: Lanjut baca tetap.
- [ ] Tujuh kotak pencarian: satu ×, hanya saat ada teks, mengosongkan, kursor tetap.
- [ ] Apa yang baru: label terbaca di kedua skin.

# Checklist v23
- [ ] Versi 1f-v23.
- [ ] Tidak ada Jelajah Acak dan tombol Lanjut baca di Al-Qur'an; keduanya di Beranda tetap.
- [ ] Filter + pencarian, jumlah ikut berubah, tetap setelah Back.

# Checklist v23a
- [ ] Versi 1f-v23a.
- [ ] Lompat ke ayat: info surah saat mengetik, ayat kosong = 1, pesan nomor salah, Lanjut baca tetap.
- [ ] Baris filter muat di 375 px.

# Checklist v23b
- [ ] Versi 1f-v23b.
- [ ] Lembar Lompat ke ayat dan pesannya memakai "surah".

# Checklist v23c
- [ ] Versi 1f-v23c.
- [ ] Kartu Lanjutkan membaca: kisah nabi, Kisah Lainnya, Renungan; posisi gulir.
- [ ] Progres nabi mengikuti penanda. Backup/Restore membawa posisi; backup lama diterima.
