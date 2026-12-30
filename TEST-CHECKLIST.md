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
