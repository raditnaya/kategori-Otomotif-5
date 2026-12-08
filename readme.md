# APEX Garage - Website Bengkel Modifikasi & Tuning

Website multipage 5 halaman untuk bengkel modifikasi dan tuning mobil. Dibuat dengan HTML5 semantik, CSS murni (Flexbox/Grid + Custom Properties), dan JavaScript murni (ES6+). Tanpa framework dan tanpa proses build.

## Struktur file

```
bengkel-mod/
├── index.html        Beranda
├── galeri.html       Portofolio sebelum/sesudah
├── paket.html        Paket layanan
├── estimasi.html     Kalkulator estimasi biaya
├── kontak.html       Form konsultasi, peta, FAQ
├── style.css         Seluruh gaya (dark mode, responsive)
├── main.js           Seluruh interaksi
└── img/
    └── FOTO-YANG-DIBUTUHKAN.txt   Daftar nama foto
```

Tidak ada tag `<style>` atau `<script>` inline. Semua halaman memanggil `style.css` dan `main.js`.

## Cara menjalankan

1. Simpan semua file dalam satu folder.
2. Buka `index.html` di browser.

Untuk pengujian yang lebih akurat (misalnya penyimpanan estimasi antarhalaman), jalankan server lokal:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Koneksi internet dibutuhkan untuk Google Fonts, peta OpenStreetMap, dan foto cadangan dari Wikimedia Commons.

## Fitur per halaman

| Halaman | Fitur |
|---|---|
| Beranda | Hero, counter statistik animasi, 3 proyek unggulan, 4 layanan utama, testimoni |
| Galeri | Filter kategori, card sebelum/sesudah, lightbox "Detail Proyek" (tutup dengan tombol X, klik latar, atau Esc) |
| Paket | 4 paket dengan item, waktu pengerjaan, dan garansi. Tombol memilih paket lalu membuka Estimasi dengan form terisi |
| Estimasi | 3 langkah (kendaraan, kategori multi-pilih, level), hasil kisaran biaya dan waktu secara langsung |
| Kontak | Form konsultasi dengan validasi, peta lokasi, jam buka, FAQ accordion |

Alur antarhalaman: paket di `paket.html` membuka `estimasi.html?paket=...`. Tombol "Kirim Estimasi ke Tim Sales" menyimpan hasil ke `sessionStorage` dan mengisi kolom visi di `kontak.html`.

## Yang perlu Anda sesuaikan

### 1. Foto proyek

Taruh foto di folder `img/` dengan nama berikut (JPG):

| Mobil | Sebelum | Sesudah |
|---|---|---|
| Nissan GT-R R35 | `gtr-sebelum.jpg` | `gtr-sesudah.jpg` |
| Honda Civic Type R | `civic-sebelum.jpg` | `civic-sesudah.jpg` |
| Toyota Alphard | `alphard-sebelum.jpg` | `alphard-sesudah.jpg` |
| Porsche 911 GT3 | `gt3-sebelum.jpg` | `gt3-sesudah.jpg` |
| Subaru WRX STI | `wrx-sebelum.jpg` | `wrx-sesudah.jpg` |
| BMW M4 Competition | `m4-sebelum.jpg` | `m4-sesudah.jpg` |

Urutan pemuatan foto:

1. File lokal di `img/`.
2. Jika tidak ada, link cadangan (atribut `data-fb`) bila tersedia.
3. Jika tetap gagal, tampil latar gradien dengan nama mobil.

Beranda memakai foto `*-sesudah.jpg` untuk GT-R, 911 GT3, dan Civic Type R.

Untuk menambah atau mengganti proyek, ubah card di `galeri.html`. Atribut `data-cat` menentukan kategori filter: `engine`, `body`, `interior`, atau `wrap`.

### 2. Rumus estimasi biaya

Buka `main.js`, bagian `// Cost estimator`. Angka dalam juta rupiah.

- `veh` adalah pengali tipe kendaraan.
- `cat` berisi `[min, max, waktu]` per kategori modifikasi.
- `lvl` berisi pengali min, pengali max, dan pengali waktu per level (Stage 1, Stage 2, Full Custom).

Rumus: `biaya = jumlah kategori x pengali kendaraan x pengali level`.

Preset paket ada di objek `presets` pada bagian yang sama.

### 3. Data bengkel

Nama "APEX Garage", alamat (Jl. Kaliurang Km 9, Sleman), jam operasional, media sosial, testimoni, dan angka statistik adalah contoh. Ganti langsung di file HTML:

- Footer dan navbar ada di fungsi template pada setiap halaman, jadi ubah di kelima file.
- Statistik beranda: atribut `data-count` pada `index.html`.
- Peta: ganti `src` iframe di `kontak.html` dengan embed lokasi Anda (OpenStreetMap atau Google Maps).

### 4. Warna dan tipografi

Semua ada di `:root` pada `style.css`:

```css
--bg:#0a0a0c;      /* Carbon Dark */
--slate:#16171d;   /* Matte Slate */
--red:#ff3b00;     /* Racing Red */
--orange:#ff5500;  /* Neon Orange */
--white:#fff;
```

Font: Saira Condensed (judul) dan Manrope (isi), dimuat dari Google Fonts.

## Catatan penting

- **Form kontak belum terhubung ke server.** Saat ini hanya validasi di browser dan pesan sukses. Hubungkan ke backend, email, atau layanan form (misalnya Formspree) sebelum dipakai nyata. Logikanya ada di `main.js` bagian `// Contact form`.
- **Angka estimasi hanya simulasi.** Hasil akhir sebaiknya dikonfirmasi setelah inspeksi kendaraan. Teks ini sudah dicantumkan di halaman estimasi.
- **Foto cadangan dari Wikimedia Commons** berupa foto mobil standar milik pihak lain dan hanya pengisi sementara. Jika dipakai di situs publik, ikuti lisensi dan kreditnya, atau ganti dengan foto proyek sendiri.
- **Aksesibilitas:** fokus keyboard terlihat, `prefers-reduced-motion` dihormati, dan menu mobile memakai `aria-expanded`.

## Kompatibilitas

Browser modern (Chrome, Edge, Firefox, Safari versi terbaru). Layout mobile-first dan responsif. Belum diuji lintas perangkat, jadi tolong cek di ponsel dan tablet Anda. Penyejajaran card di halaman Paket memakai CSS subgrid, dengan fallback flexbox di browser lama.