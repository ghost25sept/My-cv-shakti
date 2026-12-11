# My-cv-shakti

Website CV dan portofolio Shakti Puja Hariyanto. Situs statis (HTML, CSS, JavaScript tanpa dependensi), dipublikasikan lewat GitHub Pages.

## Struktur

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Struktur halaman dan konten |
| `style.css` | Seluruh gaya, responsif, cetak, animasi, dan token warna tema terang/gelap |
| `i18n.js` | Dua bahasa (Indonesia/Inggris): kamus teks, deteksi bahasa browser, tombol ID/EN |
| `script.js` | Menu, tombol tema, efek scroll, hover doodle, dan pratinjau sertifikat |
| `Profile.avif` / `Profile.webp` / `Profile.png` | Foto profil (AVIF dan WebP dipakai browser modern, PNG sebagai cadangan) |
| `CV_Shakti Puja Hariyanto.pdf` / `CV_Shakti Puja Hariyanto EN.pdf` | CV untuk diunduh atau dicetak (Indonesia dan Inggris; tombol unduh memilih sesuai bahasa) |
| `sertifikat.pdf` | Sertifikat kompetensi |
| `videos/` | Video portofolio |

## Tema terang dan gelap

- Tombol matahari/bulan ada di navbar. Pilihan disimpan di `localStorage` (kunci `theme`).
- Tanpa pilihan tersimpan, tema mengikuti pengaturan perangkat (`prefers-color-scheme`).
- Warna dikelola lewat CSS variables di `style.css`: blok `:root` untuk tema terang, `:root[data-theme="dark"]` untuk tema gelap.
- Script kecil di `<head>` `index.html` memasang `data-theme` sebelum halaman tampil, supaya tidak ada kilatan tema terang.
- Mode cetak CV selalu memakai tema terang.

## Bahasa (Indonesia / Inggris)

- Bahasa dipilih otomatis dari preferensi browser (`navigator.languages`); bahasa yang tidak didukung memakai Inggris. IP dan lokasi tidak dipakai.
- Tombol **ID / EN** di navbar mengganti bahasa tanpa reload. Pilihan manual disimpan di `localStorage` (kunci `lang`) dan menang atas bahasa browser.
- Semua teks ada di `i18n.js` (objek `DICT`, blok `id` dan `en` dengan kunci yang sama). Di `index.html`, teks diberi `data-i18n="kunci"`, dan atribut (aria-label, alt, meta) lewat `data-i18n-attr="atribut:kunci"`. Teks Indonesia di HTML tetap ada sebagai cadangan tanpa JavaScript.
- Menambah atau mengubah teks: edit kunci yang sama di kedua blok. Nama orang, perusahaan, produk, URL, dan username tidak diterjemahkan.
- `lang`, `<title>`, meta description, dan Open Graph ikut berganti.

## Menjalankan secara lokal

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.
