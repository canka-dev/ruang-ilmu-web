# Tahap 1D — Kisah Nabi

- Konten: hanya kategori Para Nabi dari indeks Android v202d.
- Artikel Markdown: 28 file, disalin byte-for-byte dari source Android.
- Data indeks hanya memuat kategori Para Nabi; Kisah Lainnya dan Renungan tidak dibawa.
- Atribusi: Alfian Yusuf Abdullah (sumber data asal, izin distribusi melalui email sebagaimana dicatat pengembang Android); Azhar Rivaldi (repository perantara, Apache License 2.0).
- Backup: formatVersion tetap 1; field `kisahRead` ditambahkan. Restore lama tanpa field ini tetap didukung.
- Bookmark kisah menggunakan kind `kisah`, ref ID artikel.
- Status baca dan progres timer disimpan di IndexedDB.
- ABS dan 114 JSON Al-Qur'an tidak diubah.
