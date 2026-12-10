# My-cv-shakti

Website CV dan portofolio Shakti Puja Hariyanto. Situs statis (HTML, CSS, JavaScript tanpa dependensi), dipublikasikan lewat GitHub Pages.

## Struktur

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Struktur halaman dan konten |
| `style.css` | Seluruh gaya, responsif, cetak, animasi, dan token warna tema terang/gelap |
| `script.js` | Menu, tombol tema, efek scroll, hover doodle, dan pratinjau sertifikat |
| `Profile.avif` / `Profile.webp` / `Profile.png` | Foto profil (AVIF dan WebP dipakai browser modern, PNG sebagai cadangan) |
| `CV_Shakti Puja Hariyanto.pdf` | CV untuk diunduh atau dicetak |
| `sertifikat.pdf` | Sertifikat kompetensi |
| `videos/` | Video portofolio |

## Tema terang dan gelap

- Tombol matahari/bulan ada di navbar. Pilihan disimpan di `localStorage` (kunci `theme`).
- Tanpa pilihan tersimpan, tema mengikuti pengaturan perangkat (`prefers-color-scheme`).
- Warna dikelola lewat CSS variables di `style.css`: blok `:root` untuk tema terang, `:root[data-theme="dark"]` untuk tema gelap.
- Script kecil di `<head>` `index.html` memasang `data-theme` sebelum halaman tampil, supaya tidak ada kilatan tema terang.
- Mode cetak CV selalu memakai tema terang.

## Menjalankan secara lokal

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000`.
