# Pencarian Ruang Cerita — v28h

- Kisah nabi dicari dari judul dan isi berkas saja; `sumber` dan `id` tidak ikut.

# Pencarian Ruang Sains — v28g

- Kotak di Ruang Sains mencari judul dan isi Indonesia (`title` + `body`), aturannya sama dengan Ruang Cerita (frasa utuh).

# Daftar Kisah 25 Nabi — v28f

- **Keputusan pemilik:** teks sumber tidak tampil di kartu daftar. Atribusi tetap ada di halaman baca (`.kisah-attribution`) dan **wajib dipertahankan**.
- `#kisah-list` memakai CSS columns (urutan ke bawah), maksimal 3 kolom; HP satu kolom.

# Bar Sebelumnya/Berikutnya — v28e

- Ayat, Tafsir, dan Hadits memakai `.quran-verse-nav` yang sama. Halaman baca yang memakainya perlu ruang bawah (lihat selector `#quran-reader-view`).
- Teks tengah: `Ayat x / n`, `Kelompok x / n`, `Hadis x / n` (urutan dalam koleksi, bukan nomor hadits).

# Tombol gulir di komputer — v28d

- `#scroll-fab` tampil di semua lebar layar (menggantikan "HP saja" di v24), untuk halaman lebih dari 1,5 tinggi layar.
- Posisi tengah (daftar ber-○/✓) dihitung dari `.main-content`.

# Ikon kopi Neo — v28c

- Desktop Neo: `i` berisi emoji tanpa padding supaya berada di tengah kotak. HP tidak berubah.

# Ikon dan nama menu — v28b

- Ruang Cerita memakai `ri-scroll`, SBS memakai `ri-target` di HP dan desktop.
- Sidebar dan judul halaman: "Ruang Sains". Bar bawah HP tetap "Sains" (tempat sempit).

# Unduh, halaman seimbang, Copy Text — v28a

- **Keputusan pemilik:** Copy Text memuat catatan penerjemah (berbeda dari APK).
- Pratinjau: Unduh selalu ada; Bagikan hanya bila didukung. Di Windows, aplikasi tujuan menu bagikan tidak selalu menerima banyak gambar.
- Jumlah gambar tetap minimum, isinya diratakan.

# Copy Text dan Share as Image — v28

- `share.js` (`RIShare.actions(data)`) dipakai ayat dan hadits. Copy Text mengikuti format APK (tanpa catatan kaki); gambar memuat catatan kaki dan sumber terjemahan.
- Gambar 1080 px, tinggi 1080–1920; teks panjang dibagi per baris menjadi beberapa gambar, huruf tidak dikecilkan.
- **Warna gambar ditulis di `share.js`** (canvas tidak membaca variabel CSS); skin baru harus ditambahkan di `background()` dan `draw()`.
- Tombol Salin lama di navigasi hadits diganti Copy Text. Sumber gambar ayat mengambil penulis dan versi dari data surah.

# Halaman baca ayat — v27

- `assets/tafsir/groups.json` berisi rentang kelompok tafsir tiap surah (dibuat dari `assets/tafsir/*.json`). **Buat ulang bila data tafsir berganti.**
- Tombol kajian memakai `RISains.byVerse` (hanya kelompok Sains).
- Sebelum pindah, entri ayat disimpan di riwayat, sehingga Back kembali ke ayat dengan mode baca yang sama.

# Back pada popup — v26b

- `window.RIModal` (awal `app.js`) mengatur `#ri-dialog` dan `#quran-jump`. Popup `<dialog>` baru wajib memanggil `RIModal.opened(dialog)` sesudah `showModal()`.
- Aksi popup yang berpindah halaman memakai `RIModal.closeThen(dialog, fn)`.

# Popup Apa yang baru — v26a

- Judul dan tombol Tutup di `.ri-dialog-head`; hanya `.ri-news` yang digulir. Popup lain tidak berubah.

# Option desktop — v26

- Mengikuti mockup pemilik proyek untuk area konten; sidebar dan font tidak diubah. HP tidak berubah.
- Urutan desktop diatur dengan `order`; ikon desktop memakai `.ico-d`, HP `.ico-m`.
- Neo memakai `--bg-clear`, `--bg-tag-s`, `--bg-tag-f` dan `--bg-opt-share`; Dark Emerald tetap hijau bawaan.

# Pandangan Penulis di Sains — v25a

- Teks di `index.html` disalin dari `ScienceScreen.java`; perbarui bila teks APK berubah. **Jangan menyalin file Java ke repo.**
- `settings` key `sainsIntroHidden` (bawaan tampil), ikut Backup; `formatVersion` tetap 1.
- Blok disembunyikan di halaman kategori dan saat mencari.

# Sains: halaman kategori — v25

- Kategori dibuka sebagai halaman (`history.state.riKategori`), seperti folder Ruang Cerita. Posisi gulir daftar disimpan di `riScroll`.
- Label "Hipotesis" tidak ditampilkan di luar artikel (`listStatus` di `sains.js`).
- Tombol gulir berada di tengah pada daftar ber-○/✓.
- Blok "Pandangan Penulis": lihat v25a.

# HP: tombol gulir, penanda Sains, kredit ayat — v24

- **Perubahan aturan (keputusan pemilik):** halaman ayat dan kartu Ayat Pilihan tidak lagi menampilkan kredit per ayat. Penerbit, sumber, versi, transkrip, lisensi, dan tautan ketentuan ada di About; perbarui About bila data terjemahan berganti. Judul edisi dan catatan penerjemah tetap.
- `#scroll-fab` (HP saja) di `app.js`; elemen sticky bawah baru harus ditambahkan ke selektornya.
- Kajian Sains memakai penanda `artikel:<id>` yang sama dengan v23d. Kalimat di `privacy.html` disesuaikan.

# Panel SBS dan bar HP — v23g

- Bar SBS Beranda HP dan panel desktop memakai `shownLevel()` di `sbs.js` (level terkunci bila hari ini sudah ada centang).
- Judul "SBS hari ini" berlatar warna (hijau; kuning di Neo), panel lebih tinggi, label "Skin" ditebalkan.

# Akses Cepat dan Back — v23f

- Panel SBS: bila hari ini sudah ada centang, memakai level terkunci; bila belum, level yang dipilih. Halaman SBS, aturan kunci, dan poin tidak berubah.
- Tombol di `.quick-card` terkena aturan umum `.quick-card button`; gaya khusus wajib memakai `.quick-card .kelas`.
- `app.js` menandai entri awal sebagai `riPage:'home'` agar Back kembali ke Beranda.

# Akses Cepat desktop — v23e

- Urutan: Skin, Progress SBS, Share app. HP tidak berubah.
- Angka SBS berasal dari `progress()` di `sbs.js`, yang juga dipakai halaman SBS (mengikuti level yang dipilih). Panel hanya membaca; tidak membuat data SBS.
- Belum pilih gender atau belum melewati layar awal: tombol "Mulai SBS".
- Share app memakai `shareApp()` yang sama dengan Option.

# Penanda baca Kisah Lainnya dan Renungan — v23d

- Disimpan di store `kisahRead` dengan id `artikel:<id kajian>`, sehingga ikut Backup; `formatVersion` tetap 1, skema database tidak berubah.
- Otomatis memakai timer dan aturan waktu Kisah Nabi (`window.RIBaca` di `app.js`); tombol ○/✓ ada di daftar (`sains.js`).
- Folder menampilkan dibaca/total. "X dari 25 nabi" tetap hanya menghitung nabi. Kajian Sains tidak ditandai.

# Ruang Cerita — v23c

- Kartu "Lanjutkan membaca" dan "X dari 25 nabi sudah dibaca" di tingkat atas Ruang Cerita. Satu nabi terhitung bila semua bagiannya ditandai.
- `settings` key `ceritaLast` = `{kind:'nabi'|'artikel', id, title, at}` (`at` = bagian naskah yang tergulir, 0..1). Ikut Backup; `formatVersion` tetap 1. Tidak menyentuh `quranLastRead`.
- `privacy.html` mencantumkan posisi cerita terakhir.
- Angka dibaca/total Kisah Lainnya dan Renungan: lihat v23d.

# Istilah — v23b

- Di web dipakai "surah", bukan "surat" (teks APK di lembar Lompat ke ayat disesuaikan).

# Lompat ke ayat — v23a

- Lembar bawah (`#quran-jump`) dengan teks dan validasi mengikuti `QuranScreen.java`; ayat kosong = 1.
- **Keputusan pemilik:** memakai mode intip, Lanjut baca tidak berubah (berbeda dari APK).

# Halaman Al-Qur'an — v23

- Jelajah Acak dihapus seluruhnya (Acak di Beranda tetap). Tombol Lanjut baca di halaman Al-Qur'an dihapus; kartu di Beranda dan `quranLastRead` tetap.
- Filter Semua/Makkiyah/Madaniyah bekerja bersama pencarian; disimpan di memori sesi (`q.filter`). Hasil `surah:ayat` tidak terkena filter.
- "Lompat ke ayat": lihat v23a.

# Tombol ×, label "Apa yang baru", intip dari pencarian — v22b

- Buka ayat lewat `2:255` memakai mode intip (`fromBookmark`): Lanjut baca tidak berubah. Menggantikan catatan v22a.
- **Kotak pencarian baru:** `type="search"` + `placeholder` (wajib) lalu langsung `<button class="ri-clear">`; input berbingkai sendiri dibungkus `.ri-field`. Input harus punya handler `input` yang memulihkan hasil saat kosong.
- **Label "Apa yang baru"** (tiap baris `NEWS` di `app.js` wajib berlabel, maksimal dua): `f` Fitur baru = kemampuan atau halaman yang sebelumnya tidak ada; `p` Perbaikan = memperbaiki atau merapikan yang sudah ada; `s` Skin = tema tampilan. Warna dari `--bg-tag-*` dan `--tx-tag` di tiap skin, kontras minimal 4,5:1.

# Cari surah:ayat — v22a

- Kotak pencarian Al-Qur'an menerima `2:255` / `2 : 255`; Enter atau ketuk hasil membuka ayat. Lanjut baca diperbarui, sama seperti "Pilih ayat" saat membaca dari daftar surah.
- Kotak pencarian kisah: tombol × bawaan browser disembunyikan.
- Arti Bacaan Sholat tidak diubah.

# Kontrol baca dan folder Ruang Cerita — v22

- `reader.js`: satu komponen (perataan, A-, A+) di `[data-reader-tools]`; nilai `readSize`/`readAlign` (bawaan 17, kiri) berlaku di Al-Qur'an, Hadits, Tafsir, Kisah, dan kajian/tulisan Sains; ikut Backup. Pilihan lama `quranFontSize`/`quranAlign` dipakai bila belum ada. **Halaman baca baru wajib memakai komponen ini.**
- Paragraf yang sebagian besar Arab diberi `dir=rtl`. Judul, tombol, keterangan sumber, dan catatan kaki tidak ikut perataan.
- Ruang Cerita: folder Kisah 25 Nabi, Kisah Lainnya, Renungan; folder tercatat di `history.state.riCerita`.
- Arti Bacaan Sholat belum memakai komponen ini (menunggu keputusan pemilik).

# Skin Neo Brutalism — v21

- `skin-neo.css`: semua aturan di bawah `:root[data-skin=neo]`. Fitur baru perlu dicek di kedua skin.
- Pilihan di `localStorage ri-skin` (dibaca skrip di `<head>` sebelum halaman tampil, juga di `privacy.html`); ikut Backup sebagai setting `skin`. Backup lama tidak mengubah skin.
- Splash, intro, dan gambar kajian tidak ikut skin. Tanpa Kiblat dan lonceng. Ilustrasi masjid Beranda disembunyikan di Neo (tidak ada di APK).
- `::backdrop` memakai warna langsung (browser lama tidak mewarisi variabel di sana).

# Token tampilan — v20 (skin tahap 1)

- Warna, border, bayangan, dan radius di `styles.css` dan `privacy.html` ada di blok `:root` (`--tx-` teks, `--bg-` latar, `--bd-` garis, `--bc-` warna garis, `--sh-`/`--ts-` bayangan, `--r-` radius). Tampilan Dark Emerald tidak berubah.
- **Aturan baru: nilai warna/border/bayangan/radius ditulis sebagai variabel, bukan langsung di aturan.**
- Dikecualikan: splash dan intro (`.sp-*`, `intro.js`), gambar, `theme-color`, dan warna manifest.
- Tahap 2 (Neo Brutalism) menunggu persetujuan tahap 1.

# Option desktop dan kontak privasi — v19

- Email pribadi dihapus dari `privacy.html` (satu-satunya tempat); kontak diganti GitHub Issues `canka-dev/ruang-ilmu-web`. **Jangan menulis email pribadi di source.**
- Desktop: menu Option di sidebar memakai halaman Option dan About yang sama dengan HP (lebar maksimal 640px), menggantikan daftar Lainnya lama. Baris Kebijakan Privasi hanya di desktop (di HP ada dalam About).
- Desktop: splash dan intro hanya lewat "Lihat intro lagi". HP tidak berubah.
- Ayat Pilihan tidak diubah: 13:28 sudah keluar, 3:139 dan 16:128 sudah ada. Total 29.

# Daftar Ayat Pilihan — v18e

- 13:28 dikeluarkan, 16:128 ditambahkan (teks dari data terjemahan). Total 29. Versi `1f-v18e`.

# Ayat Pilihan dan Jelajah Acak — v18d

- `home-verses.json`: 29 ayat, teks disalin dari `assets/quran/`.
- Ketuk Ayat Pilihan dan Jelajah Acak memakai mode intip (`fromBookmark`): Lanjut baca tidak berubah, termasuk setelah muat ulang.
- Jelajah Acak: peluang sama per ayat; saat offline hanya dari surah tersimpan.

# Putaran acak — v18c

- `RIDeck` (`app.js`) dipakai Ayat Pilihan dan Kajian Sains Pilihan. Posisi di `localStorage` (`ri-deck-ayat`, `ri-deck-kajian`), tidak ikut backup.
- Menunggu persetujuan: tambahan referensi ayat (teks harus dari data terjemahan).

# Kartu kajian desktop — v18b

- Motif memakai aturan `.featured:after` yang sama. Gambar mengikuti rasionya, maksimal 280×220 px. Versi `1f-v18b`.

# Koreksi Beranda desktop — v18a

- Kanan: Akses Cepat (dropdown Skin, baru ada Dark Emerald; belum menyimpan apa pun), lalu Backup/Restore/Traktir Kopi. Alur Belajar disembunyikan di desktop.
- Kategori "Teori Penulis" tidak ikut diacak di Kajian Sains Pilihan.

# Beranda desktop — v18

- Desktop (≥701px): kartu menu dan Akses Cepat disembunyikan (markup tetap dipakai HP).
- Kajian Sains Pilihan (`sains.js`): acak dari kajian sains bergambar; gambar `contain`, disembunyikan bila gagal dimuat. Back kembali ke Beranda.

# Privasi — v17b

- Teks Backup, Server, dan kartu About diperbarui (disetujui pemilik proyek). Versi `1f-v17b`.
- Desktop: tautan di bawah sidebar membuka `privacy.html` sebagai lapisan (`#privacy-layer`); Kembali/Back menutupnya.
- Menggantikan catatan terbuka v17a.

# Pemeriksaan privasi — v17a

- Isi halaman privasi dicocokkan dengan kode; teks tidak diubah. Versi `1f-v17a`.
- Catatan terbuka: gender bisa tersirat dari ID tugas pekanan di backup; desktop belum punya tautan ke privasi; kartu privasi di About belum menyebut log IP GitHub.

# Kebijakan privasi — v17

- `privacy.html` (teks disetujui pemilik proyek, berlaku 31 Desember 2026), ditautkan dari About, tersimpan untuk offline.
- **Perbarui halaman ini bila kode mulai mengirim atau menyimpan data baru, atau memakai layanan luar.**

# v16

- Baris intro "Offline" diganti "Bisa dibaca offline setelah pernah dibuka" (keputusan pemilik proyek).
- Nomor versi tidak lagi tampil di halaman Option; tetap ada di About.
- Halaman privasi: lihat v17.

# Splash, intro, dan About — v15

- Hanya layar HP. `intro.js` meniru `IntroScreen.java`: splash 2 detik (bisa diketuk), sekali per sesi tab; intro 12 detik untuk yang belum pernah melihat (`localStorage ri-intro-seen`), bisa diulang dari Option.
- About: teks dari `AboutScreen.java`; kartu Kiblat dan font dibuang. Keterangan sumber ada di `index.html`; perbarui bila data berganti.
- Keterangan transkrip (v16) disalin persis dari `text_edition.transcript_info`. Perbarui bila versi terjemahan berganti. **Jangan menyalin `content.db` ke repo.**

# Halaman Option layar HP — v14

- Hanya layar ≤700px; desktop tetap memakai daftar Lainnya.
- Tombol Backup di Beranda HP membuka pilihan Backup atau Restore. Versi ada di bawah Option.
- Skin dan gembok: "Segera hadir". Share app memakai menu bagikan bawaan, cadangan "Salin link".
- Daftar "Apa yang baru" ada di `app.js` (`NEWS`); tambahkan satu baris tiap versi.

# Beranda layar HP meniru APK — v13

- Hanya untuk lebar ≤700px (`styles.css`, bagian paling bawah); desktop tidak berubah. `.d-only`/`.m-only` memisahkan teks.
- Tanpa kompas Kiblat dan lonceng. Gear membuka Lainnya. Kartu SBS punya bar tugas hari ini.
- Halaman referensi SBS dan reward bulanan bergeser ke versi berikutnya.

# Sehari Bersama Sunnah tahap 1 — v12

- `sbs.js` mengikuti APK versi client (tanpa tambah/edit/hapus tugas). Data `assets/sbs/` dibuat `tools/convert_sbs.py`; teks mengikuti `sbs_seed.json`. **Jangan menyalin seed atau file Android ke repo.**
- Poin per tugas: Easy 2, Normal 3, Expert 4. Pekanan = bobot x poin level x 10. Hari berganti pukul 04.00.
- Berbeda dari APK (disetujui): level dicatat saat centang pertama (dan saat memilih level pada hari yang belum dicentang); hari yang sudah dicentang tidak berubah; hari tanpa catatan memakai level terakhir sebelumnya. Persentase dibulatkan ke bawah.
- Progres disimpan di `settings` (key `sbs`). Backup menambah bagian opsional `sbs`, `formatVersion` tetap 1, tanpa gender.
- Gambar buang air kecil diganti gambar milik pemilik proyek. `wake_dua` dilewati.
- Belum ada: halaman referensi (v13), reward bulanan (v14; grade A≥80, B≥60, C≥40, D≥20, E≥10, persentase dibulatkan ke bawah).

# Traktir Kopi — v11

- Tautan `https://saweria.co/canka` dan teks popup disalin persis dari APK (`MainActivity.java`, `openSupportLink`).
- Tombol: kartu bawah sidebar Beranda (desktop), dasar Beranda (iPhone), dan menu Lainnya. Popup hanya muncul saat diketuk.
- Hanya tautan yang dibuka di tab baru; tanpa script, gambar, atau tracking dari Saweria. Saat offline muncul keterangan perlu internet.

# Pencarian Beranda — v10

- `search.js`: Al-Qur'an (terjemahan Indonesia tanpa catatan kaki, nama surah, `2:152`), Tafsir, Hadits (aturan sama dengan halaman Hadits, ID+EN), Sains, Ruang Cerita. Minimal 3 huruf, semua kata harus ada, dijalankan lewat tombol Cari.
- Data dimuat hanya saat mencari, 3 berkas sekaligus, ada progres dan Batal. Membuka hasil atau meninggalkan halaman menghentikan pencarian.
- Al-Qur'an dan Tafsir disimpan di cache `ruang-ilmu-data` (tidak terhapus saat versi naik). Hasil dibuka tanpa mengubah Lanjut baca.
- `assets/search/manifest.json` berisi hash dan ukuran berkas. **Jangan diedit tangan.**

## Langkah update kajian (satu langkah)

1. Seret `ruang_ilmu_science_seed.zip` ke `tools/konversi-sains.bat` (hash ikut diperbarui).
2. Di GitHub Desktop, centang: **semua perubahan di `assets/sains/`** (termasuk gambar baru dan yang terhapus) dan **`assets/search/manifest.json`**. Tidak perlu menaikkan versi. Jangan centang ZIP seed.
3. Commit, lalu Push.

Jika yang diubah data tafsir, Al-Qur'an, hadits, atau kisah: jalankan `tools/perbarui-daftar.bat`, lalu centang data yang berubah dan `manifest.json`.

# Hadits tahap 1 (hanya baca) — v8

- Koleksi: Sahih al-Bukhari (7.589) dan Sahih Muslim (7.563), Indonesia dan English, tanpa teks Arab. Sumber: `fawazahmed0/hadith-api@1`. Penerjemah: Muhsin Khan (Bukhari English), Abdul Hamid Siddiqui (Muslim English); Indonesia tidak disebutkan di metadata.
- **Keputusan pemilik proyek:** Bukhari dan Muslim beserta terjemahannya ditayangkan (diputuskan sejak build APK).
- Data: `tools/convert_hadits.py content.db` membuat `assets/hadits/` (index + satu file per kitab). Hanya tabel hadits yang diekspor. **Jangan menyalin `content.db` ke repo.**
- Teks kosong atau terpotong di sumber ditampilkan apa adanya dengan penanda; tidak ditambal.
- Pencarian kata kunci memuat seluruh koleksi (atau kitab terpilih) hanya saat mencari, dengan progres dan Batal. Data yang pernah dimuat disimpan di cache `ruang-ilmu-hadits`.
- Nomor ditampilkan seperti APK (279.04 = 279d); referensi kajian dicocokkan lewat `arabic_number`. Hadits pembukaan Muslim tanpa `arabic_number` memakai nomor internal, seperti APK.
- v9: nama kitab dari `HadithBooks.java` (`tools/hadith_books.json`); urutan (`hadith_id`) dan aturan pencarian mengikuti `ContentDatabase.java`. Pencarian jalan lewat tombol Cari, bukan saat mengetik.
- Belum ada: Bookmark hadits (tahap 2), Share as Image. Versi `1f-v9`.

# Sains, Kisah Lainnya, Renungan (hanya baca) — v7

- Sumber: `ruang_ilmu_science_seed.zip` dari APK, diubah oleh `tools/convert_sains.py` (Windows: `tools/konversi-sains.bat`) menjadi `assets/sains/kajian.json` dan `assets/sains/img/`.
- Update kajian: jalankan konversi, lalu Commit semua perubahan di `assets/sains/`. Tidak perlu mengubah kode atau versi. **Jangan menyalin ZIP seed ke repo** (berisi Decipher).
- Konversi membuat ulang `assets/sains/`, jadi jangan menaruh file lain di sana. Teks tidak diubah; hanya alamat gambar.
- Decipher Quran dilewati. Kisah Lainnya dan Renungan tampil di Ruang Cerita. Status tampil sebagai label; hadits hanya teks.
- Referensi ayat dibuka tanpa mengubah Lanjut baca. Bookmark memakai `kind: sains` dan ID kajian APK.
- Gambar disimpan di cache `ruang-ilmu-sains-media` setelah kajian dibuka. Versi `1f-v7`.

# Backup/Restore lebih jelas — v6

- Nama file backup: `RuangIlmu-Backup-YYYY-MM-DD-HHmm.json` (waktu lokal). Isi format tidak berubah (`formatVersion: 1`); nama dan backup lama tetap diterima.
- Popup setelah Backup, sebelum memilih file, dan konfirmasi (tanggal, jumlah isi, dampak) sebelum Restore.
- Restore tetap menggabungkan: tidak menghapus data, data dengan kunci sama diganti isi file.
- File diperiksa dulu dan ditulis dalam satu transaksi IndexedDB; jika gagal, data lama tidak berubah.
- Posisi Lanjut baca diperbarui tanpa muat ulang. Skema database tidak berubah. Versi `1f-v6`.

# Perbaikan Back pada Tafsir — 1F-b v5

- Penyebab: handler `popstate` di `quran.js` ikut mengatur halaman untuk state `riPage`. Peta halamannya tidak memuat Tafsir dan Ruang Cerita, sehingga `#coming-page` diberi kelas `active` setelah Back atau tombol “Daftar surah”. CSS `.page.active` mengalahkan atribut `hidden`, sehingga perbaikan v4 tidak cukup.
- Perbaikan: state `riPage` kini hanya dipulihkan oleh `app.js`; peta `leaveShell()` dilengkapi.
- Membuka menu Tafsir saat surah masih dimuat kini membatalkan pemuatan tersebut.
- Versi `1f-v5`. Data tafsir tidak diubah.

# Perbaikan panel Segera hadir pada Tafsir — 1F-b v4

- Penyebab: `comingNames` di `app.js` masih memuat `tafsir:'Tafsir'`, sehingga Tafsir belum sepenuhnya dikeluarkan dari daftar halaman placeholder. Panel generik `#coming-page` juga tidak diberi perlindungan eksplisit ketika halaman Tafsir diaktifkan.
- Perbaikan: menghapus Tafsir dari `comingNames`; halaman Tafsir tetap diarahkan ke `pageIds.tafsir` (`#tafsir-page`). `#coming-page` disembunyikan secara eksplisit ketika navigasi menuju Tafsir dan dilepas dari kelas `active`.
- `#coming-page` diberi atribut `hidden` pada HTML awal. Navigasi ke halaman placeholder lain membuka kembali panel itu, sehingga Hadits, Sains, dan SBS tetap menampilkan "Segera hadir".
- Tidak mengubah data tafsir maupun fitur lain.
- Versi dinaikkan menjadi `1f-v4`; service worker mengambil nama cache dari `version.js`.

# Perbaikan selector dan cache Tafsir — 1F-b v3

- Penyebab error Console: `tafsir.js` memanggil `$('#tafsir-retry').hidden` pada `showLoading()`, tetapi `index.html` tidak memiliki elemen dengan ID `tafsir-retry`. Selector menghasilkan `null`, sehingga muncul `Cannot set properties of null (setting 'hidden')`.
- Audit seluruh selector ID statis pada `tafsir.js` terhadap `index.html`: semua ID sekarang tersedia. Tombol `tafsir-retry` ditambahkan sebagai elemen tetap; pesan gagal tidak lagi menyisipkan tombol duplikat ke dalam konten.
- Tombol retry disembunyikan saat loading dan ditampilkan saat fetch gagal.
- `index.html` dimasukkan ke paket agar markup dan JavaScript reader diperbarui bersama, bukan mengandalkan markup lama.
- Cache versi dinaikkan ke `1f-v3`. Service worker memakai cache baru yang terisolasi berdasarkan `RI_VERSION`; aktivasi menghapus cache rilis sebelumnya. CORE mencakup `index.html`, `app.js`, `tafsir.js`, dan `version.js`, sehingga app shell baru terpasang sebagai satu set.
- Tidak mengubah data tafsir.
- Panel generik "Segera hadir" tetap hanya untuk halaman fitur yang belum tersedia; halaman Tafsir memiliki panel pembacanya sendiri.

# Perbaikan bug navigasi pembaca Tafsir — 1F-b v2

- Penyebab bug: `openSurah()` menimpa kontainer daftar surah dengan teks "Memuat tafsir surah…". Ketika kembali ke daftar, kode hanya menukar visibilitas panel dan tidak merender ulang daftar. Karena itu input pencarian tetap berisi `72`, tetapi daftar yang telah ditimpa tidak kembali.
- Penyebab kedua: pemuatan async tidak memiliki identitas permintaan. Respons lama dapat selesai setelah pengguna berpindah halaman atau memilih surah lain dan kemudian menimpa tampilan terbaru.
- Perbaikan: daftar surah tidak lagi dipakai sebagai indikator loading. Status loading/error ditampilkan pada panel pembaca; daftar dirender ulang memakai nilai pencarian yang masih tersimpan ketika kembali.
- Tombol "Daftar surah" menggunakan riwayat browser. Tombol Back browser dan tombol kembali halaman mengikuti transisi yang sama.
- Setiap pemuatan memiliki token permintaan. Navigasi keluar membatalkan permintaan aktif; respons lama diabaikan sehingga tidak dapat menimpa halaman lain.
- Kegagalan fetch/HTTP/JSON menampilkan pesan gagal dan tombol "Coba lagi". Retry mengulang pemuatan tanpa menambah entri riwayat.
- Tidak mengubah data tafsir di `assets/tafsir/` maupun posisi Lanjut baca Al-Qur'an.
- Versi dinaikkan menjadi `1f-v2`; nama CACHE service worker otomatis mengikuti `version.js`.

# Tahap 1F-b — Pembaca Tafsir As-Sa'di

- Mengaktifkan halaman Tafsir dari sidebar, kartu fitur Beranda, dan menu Lainnya.
- Menambahkan daftar 114 surah dengan pencarian nama/nomor surah. File `assets/tafsir/{nomor}.json` dimuat hanya ketika surah dipilih; data surah yang telah dimuat dipertahankan selama sesi.
- Pembaca menampilkan kelompok tafsir berdasarkan struktur data sumber, termasuk rentang ayat multi-ayat, pemilih kelompok, kontrol ukuran teks A−/A+, serta navigasi Sebelumnya/Berikutnya yang berpindah per kelompok.
- HTML tafsir disanitasi sebelum ditampilkan: elemen yang diizinkan dipertahankan, atribut dibatasi pada `class`, `lang`, dan `dir`; skrip, event handler, dan atribut aktif lainnya tidak dieksekusi. Isi teks sumber tidak diedit.
- Atribusi ditampilkan: **QuranEnc.com · Tafsir As-Sa'di bahasa Indonesia · V1.0.0**.
- Service worker menggunakan cache versi baru `ruang-ilmu-web-1f-v1`. Permintaan file tafsir per surah disimpan ke cache setelah berhasil diunduh, sehingga surah yang pernah dibuka dapat dibaca offline.
- Tidak mengubah file data `assets/tafsir/` maupun logika penyimpanan posisi Lanjut baca Al-Qur'an. Bookmark tafsir belum termasuk tahap ini.
- File versi aplikasi dinaikkan menjadi `1f-v1`; `sw.js` memuat `tafsir.js` dalam cache inti dan nama cache mengikuti `version.js`.

# Tahap 1F-a — Pemecahan data Tafsir As-Sa'di Indonesia

- Data sumber: QuranEnc.com, **Tafsir As-Sa'di bahasa Indonesia, versi V1.0.0**. Atribusi ini wajib ditampilkan pada halaman Tafsir saat implementasi pembaca di Tahap 1F-b.
- Data tafsir dipecah menjadi 114 file JSON berdasarkan nomor surah pada `assets/tafsir/`; setiap entri ayat tetap dipertahankan.
- Cakupan tetap 114 surah dan 6.236 kunci ayat. Nilai referensi antarayat dipertahankan; `72:11` kini merujuk ke `72:7`.
- Kelompok `72:7` mencakup `72:7` sampai `72:11`. `ayah_keys` diperbarui sesuai rentang tersebut.
- Berdasarkan halaman QuranEnc surah 72, ditambahkan terjemahan gabungan ayat 10–11 (berakhiran “Al-Jin: 10-11”) tepat sebelum tafsir (10), serta paragraf tafsir (11) setelah tafsir (10). Paragraf (11) disalin dari teks QuranEnc yang diberikan pengguna dan dicocokkan dengan halaman sumber.
- Paragraf tafsir (10) dipertahankan tanpa perubahan; teksnya cocok dengan halaman QuranEnc.
- Tidak ada teks tafsir pada kelompok selain `72:7` yang diubah. Tahap ini hanya menyiapkan data; halaman pembaca akan dikerjakan pada Tahap 1F-b.

# Pembaruan posisi label versi sidebar — v18

- Memindahkan label versi desktop ke kelompok bawah sidebar bersama garis pemisah dan status “Offline-ready · Tanpa akun”.
- Kelompok bawah menggunakan `margin-top: auto`, sehingga tetap berada di dasar sidebar pada berbagai tinggi layar dan tidak menjadi bagian dari alur menu.
- Tampilan versi di menu Lainnya pada iPhone tidak diubah.
- Sumber versi dinaikkan menjadi `1e-v18` melalui `version.js`; service worker menggunakan sumber yang sama untuk nama cache.
- Tidak ada perubahan pada data Al-Qur'an maupun fitur lainnya.

# Pembaruan label versi aplikasi — v17

- Menampilkan nomor versi kecil dan redup pada bagian bawah sidebar desktop, tepat sebelum garis pemisah teks status offline.
- Menampilkan nomor versi yang sama di bawah daftar menu Lainnya pada iPhone.
- Label mengambil nilai dari `version.js`, yaitu `1e-v17`; halaman menampilkan `Versi 1e-v17`.
- Service worker memuat file `version.js` yang sama melalui `importScripts()` dan membentuk nama cache dari nilai tersebut. Dengan demikian label versi dan cache tidak dikelola terpisah.
- `version.js` dimasukkan ke cache inti. Perubahan `sw.js` dan `version.js` membuat pembaruan service worker terdeteksi saat browser memeriksa versi baru.
- Tidak ada perubahan pada data Al-Qur'an maupun konten aplikasi lainnya.

# CATATAN — Ruang Ilmu Web

Dokumen ini mencatat keadaan implementasi web sampai pembaruan identitas visual/logo Android (Tahap 1A–1D dan penyempurnaan Beranda).

## Pembaruan pembaca Al-Qur'an — navigasi ayat sticky v16

- Tombol **Sebelumnya** dan **Berikutnya** ditampilkan dalam satu baris tetap di bagian bawah saat halaman baca ayat terbuka; tidak ditampilkan pada daftar surah atau halaman lain.
- Pada iPhone, baris navigasi berada tepat di atas navigasi bawah dan memperhitungkan `env(safe-area-inset-bottom)` untuk Safari maupun mode PWA.
- Pada desktop, baris navigasi menempel di bawah area konten utama dengan offset sidebar, sehingga tidak menutupi sidebar.
- Konten pembaca diberi ruang bawah agar terjemahan, catatan kaki, dan tombol bookmark tidak tertutup. Area sentuh kedua tombol minimal 44 px.
- Perpindahan ayat tetap menggunakan perilaku yang ada: tampilan kembali ke bagian atas halaman baca. Batas ayat pertama dan terakhir tetap dinonaktifkan seperti sebelumnya.
- Tidak ada perubahan pada data Al-Qur'an atau logika pemilihan ayat.
- Cache service worker dinaikkan ke `ruang-ilmu-web-1e-v16`.

## Fitur yang sudah tersedia

- **PWA dan tema Dark Emerald**: aplikasi web responsif untuk desktop dan iPhone, dapat dipasang sebagai PWA, mendukung cache/offline, dan tidak memerlukan akun.
- **Beranda**: ayat pilihan yang diambil dari data lokal, tombol Acak, kartu menu, Akses Cepat, Alur Belajar, dan tombol **Lanjut baca Al-Qur'an** yang muncul setelah posisi baca tersedia.
- **Al-Qur'an**: daftar 114 surah, pencarian surah, pembaca terjemahan Indonesia dan Inggris (tanpa teks Arab), pemilih ayat, ukuran teks, Normal/Justify, bookmark ayat, dan penyimpanan posisi baca. Data surah dimuat per berkas JSON; surah yang pernah dibuka dapat dibaca offline. Data terjemahan, catatan kaki, penanda, atribusi, dan versi sumber dipertahankan dari sumber konversi. Tampilan web hanya memuat Kemenag RI dan Saheeh International; Rowwad tidak disertakan sebagai pilihan/data terjemahan terpisah.
- **Arti Bacaan Sholat (ABS)**: empat tab Latin, All, Arab, dan Mode Hafalan; tersedia offline.
- **Bookmark**: menyimpan dan menghapus bookmark ayat serta kisah; membuka bookmark ayat tidak mengubah posisi Lanjut baca.
- **Ruang Cerita**: daftar Kisah Nabi dari berkas Markdown lokal, pencarian, penanda sudah dibaca, timer baca yang berhenti ketika keluar layar, pengaturan ukuran dan perataan teks, serta bookmark kisah. Atribusi dan informasi lisensi sumber disertakan bersama konten.
- **Backup/Restore**: penyimpanan lokal melalui IndexedDB; mencakup bookmark, progres baca kisah, dan data pengguna yang didukung. Format backup lama tetap didukung.
- **Navigasi**: sidebar desktop maksimal lima item. Navigasi bawah iPhone enam item seperti APK (Home, Al-Qur'an, Hadits, Tafsir, Sains, Bookmark) — keputusan pemilik proyek, v13. Lainnya dibuka lewat ikon gear di Beranda. Fitur yang belum tersedia diberi label/redup.
- **Identitas visual/logo**: ikon resmi atom-bulan-sabit dari file yang diberikan pemilik proyek disimpan sebagai `assets/brand/ruang-ilmu-logo.png` dan digunakan pada header desktop serta iPhone. Ikon PWA menggunakan artwork yang sama.
- **Beranda desktop**: ilustrasi masjid panorama berada di sisi kanan area hero. Gambar desktop dan gambar hero mobile dipisah agar tampilan iPhone tetap dipertahankan.

## Struktur file utama

```text
/
├── index.html                 # Struktur halaman dan komponen UI
├── styles.css                 # Tema Dark Emerald dan layout responsif
├── app.js                     # Navigasi, ABS, IndexedDB, Bookmark, Backup/Restore, Ruang Cerita
├── quran.js                   # Daftar/pembaca Al-Qur'an dan posisi Lanjut baca
├── sw.js                      # Cache PWA dan strategi offline
├── manifest.webmanifest       # Metadata PWA
├── CATATAN.md                 # Dokumen status dan aturan kerja
├── README.md                  # Petunjuk proyek
├── TEST-CHECKLIST.md          # Checklist pengujian
└── assets/
    ├── brand/                 # Logo resmi Ruang Ilmu
    ├── icons/                 # Ikon PWA dari emblem logo resmi
    ├── abs/                   # Materi ABS
    ├── quran/                 # index.json dan JSON per surah
    ├── kisah_nabi/            # Indeks, Markdown kisah, atribusi/lisensi
    ├── hero-mosque.jpg        # Ilustrasi hero untuk layar kecil
    ├── hero-mosque-desktop.jpg# Ilustrasi hero panorama desktop
    └── home-verses.json       # Data ayat pilihan Beranda
```

## Aturan kerja

1. Gunakan HTML, CSS, dan JavaScript murni; tanpa framework, bundler, atau proses build.
2. Aplikasi tetap tanpa server aplikasi, login, analytics, dan tracking. Data pengguna disimpan lokal di IndexedDB.
3. Jangan mengubah project Android.
4. Teks Al-Qur'an, terjemahan, ABS, kisah, dan sumber konten harus diambil persis dari data sumber. Jangan mengetik ulang, mengarang, atau mengubah isi.
5. Jangan menambahkan aset atau konten yang izinnya belum jelas. Pertahankan atribusi dan lisensi yang menyertai sumber. Logo resmi Ruang Ilmu yang dipakai web mengikuti file ikon atom-bulan-sabit yang diberikan langsung oleh pemilik proyek; jangan menggantinya dengan logo lain dari source Android.
6. Data besar dimuat bertahap/per bagian; jangan memuat seluruh isi Al-Qur'an sekaligus.
7. Pertahankan kompatibilitas Backup/Restore lintas tahap. Perubahan skema IndexedDB harus menaikkan versi database dan melakukan migrasi tanpa menghapus data lama.
8. Setiap perubahan app shell harus menaikkan konstanta `CACHE` di `sw.js`. Service worker harus mengaktifkan versi baru dan membersihkan cache lama secara otomatis.
9. Jangan mengubah ABS atau JSON Al-Qur'an ketika tugas tidak memerlukannya. Pada setiap paket, nyatakan file/folder yang harus dicentang untuk Commit dan yang harus dibiarkan tidak dicentang.
10. Setelah setiap tahap, sertakan ZIP, daftar file upload, cara deployment GitHub Pages, dan checklist tes perangkat.
11. Untuk perubahan tampilan desktop, pertahankan layout iPhone yang sudah disetujui kecuali pengguna meminta perubahan khusus mobile.
12. Gunakan aset logo resmi untuk identitas Ruang Ilmu; jangan menggantinya dengan ikon generik atau mengetik ulang wordmark.

## Belum dikerjakan

- **Bookmark Hadits** — tahap 2.
- **Bookmark Tafsir** — belum diimplementasikan (pembaca Tafsir sudah tersedia).
- **Decipher Quran** — sengaja tidak disalin ke web.
- **SBS** — halaman referensi dan reward bulanan.

## Catatan pembaruan Beranda dan logo

- Tombol **Lanjut baca Al-Qur'an** mengambil nilai `quranLastRead` dari IndexedDB. Tombol hanya tampil jika posisi baca tersedia. Membuka ayat melalui Bookmark tetap tidak mengubah posisi baca terakhir.
- Area hero desktop memakai `assets/hero-mosque-desktop.jpg`; area hero iPhone tetap memakai `assets/hero-mosque.jpg`.
- Ikon resmi atom-bulan-sabit (file dari pemilik proyek) ditampilkan pada sidebar desktop dan header iPhone melalui `assets/brand/ruang-ilmu-logo.png`, disertai wordmark “Ruang Ilmu — Perpustakaan Islam”. Ikon PWA, favicon, dan Apple Touch Icon memakai artwork yang sama.
- Cache service worker setelah Tahap 1E: `ruang-ilmu-web-1e-v14`.


## Pembaruan logo v13
- Mengoreksi identitas logo: gunakan ikon hijau dengan simbol atom, bulan sabit, dan bintang putih sesuai file `Ikon-Versi-3-atom-sabit.webp` yang diberikan pemilik proyek.
- Mengganti aset brand, favicon, ikon PWA 192/512, dan Apple Touch Icon dengan artwork tersebut.
- Sidebar desktop dan header iPhone menampilkan ikon bersama teks “Ruang Ilmu — Perpustakaan Islam”.
- Cache service worker dinaikkan ke `ruang-ilmu-web-1e-v13`.


## Pembaruan Tahap 1E — Perapian Beranda

- **Hero desktop**: tinggi area hero desktop ditambah agar ilustrasi masjid lebih terlihat sebelum kartu di bawahnya; tepi atas dan kanan gambar dilembutkan dengan gradasi. Aturan hero iPhone tetap memakai ukuran, posisi, dan aset mobile sebelumnya.
- **Kartu Ayat Pilihan**: pseudo-element ornamen bintang terpotong (`.featured:before`) dihapus karena menjadi sumber artefak kecil yang tampak mengintip di dekat tepi atas kartu. Ornamen pola latar lainnya dipertahankan.
- **Kolom pencarian Beranda**: ikon diganti menjadi SVG kaca pembesar. Kolom tetap nonaktif dengan keterangan “Pencarian segera hadir”.
- **Kartu Bookmark**: subjudul menjadi “Ayat & kisah tersimpan”.
- **Lanjut baca Al-Qur'an**: nama surah diambil dari `assets/quran/index.json` berdasarkan nomor surah yang tersimpan di IndexedDB; contoh tampilan “Terakhir: Al-Fatihah, ayat 2”. Lookup memakai data lokal yang juga tersedia offline.
- **Catatan kaki Ayat Pilihan**: penanda seperti `[50]` dibuat dapat diketuk hanya jika catatan dengan nomor yang sama ditemukan pada data terjemahan Indonesia di JSON surah. Isi catatan ditampilkan apa adanya dari sumber. Penanda yang catatannya tidak tersedia tetap ditampilkan sebagai teks biasa dan tidak diberi catatan buatan.
- **Offline Ayat Pilihan**: JSON Surah Al-Baqarah, Ali 'Imran, dan An-Nisa' ditambahkan ke daftar cache inti karena seluruh referensi Ayat Pilihan saat ini berasal dari tiga surah tersebut. File JSON sumber tidak diubah.
- Cache service worker paket ini: `ruang-ilmu-web-1e-v14`.


## Perbaikan catatan kaki Ayat Pilihan — v15

- Setiap penanda catatan kaki dapat dibuka atau ditutup secara independen; membuka satu catatan tidak menutup catatan lain.
- Catatan yang terbuka ditampilkan sebagai baris terpisah, masing-masing diawali nomor penanda. Urutannya mengikuti posisi penanda dalam teks ayat, bukan urutan ketukan.
- Mengetuk penanda yang sama kembali menutup catatan tersebut. Tombol Acak memuat ayat berikutnya dan menutup seluruh catatan yang terbuka.
- Isi catatan tetap diambil dari field `footnotes` pada JSON surah; tidak ada teks ayat atau catatan sumber yang diedit.
- Cache service worker dinaikkan ke `ruang-ilmu-web-1e-v15`.


## Perbaikan ukuran teks versi — v18a

- Ukuran teks versi pada sidebar desktop dan menu Lainnya di iPhone dinaikkan dari 10px menjadi 11px.
- Sumber versi tunggal diperbarui menjadi `1e-v18a`; service worker mengambil nilai cache dari sumber versi yang sama.
- Tidak ada perubahan pada data Al-Qur'an maupun fitur lainnya.
