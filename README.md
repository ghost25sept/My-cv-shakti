# My CV Shakti

Website CV dan portofolio pribadi **Shakti Puja Hariyanto**. Dibangun sebagai situs statis bilingual (Bahasa Indonesia & Inggris) dengan HTML, CSS, dan JavaScript murni sehingga siap langsung dipublikasikan melalui **GitHub Pages**.

## Struktur Folder

```text
.
├── index.html                                         # Halaman utama (entry point GitHub Pages)
├── css/
│   └── style.css                                      # Gaya utama, token tema, animasi, responsif, dan mode cetak
├── js/
│   ├── i18n.js                                        # Kamus ID/EN, deteksi bahasa browser, dan tombol toggle bendera
│   └── script.js                                      # Transisi tema Hybrid Liquid Ink + Radial Reveal, text scramble, scroll reveal, hover doodle, dan modal sertifikat
├── assets/
│   ├── icons/
│   │   ├── favicon.svg                                # Ikon situs vektor
│   │   └── favicon.ico                                # Ikon situs fallback
│   ├── images/
│   │   ├── profile-light.avif                         # Foto profil mode terang (AVIF)
│   │   ├── profile-light.webp                         # Foto profil mode terang (WebP)
│   │   ├── profile-light.png                          # Foto profil mode terang (PNG fallback & cetak)
│   │   ├── profile-dark.webp                          # Foto profil mode gelap (WebP)
│   │   └── profile-dark.png                           # Foto profil mode gelap (PNG fallback)
│   ├── videos/
│   │   ├── word-hacks-ep002-daftar-isi.mp4            # Video showcase Word Hacks EP002
│   │   ├── word-hacks-ep006-halaman-kosong.mp4        # Video showcase Word Hacks EP006
│   │   └── bantuin-doc-promo.mp4                      # (Tambahkan secara manual jika berkas video promo tersedia)
│   └── documents/
│       ├── cv-shakti-puja-hariyanto-id.pdf            # CV PDF versi Bahasa Indonesia
│       ├── cv-shakti-puja-hariyanto-en.pdf            # CV PDF versi Bahasa Inggris
│       └── sertifikat-kompetensi.pdf                  # Pratinjau & unduhan sertifikat kompetensi
├── server.js                                          # Server statis lokal (Node.js / Express, port 3000)
├── package.json                                       # Konfigurasi skrip lokal (dev, start, build, lint)
├── .gitignore                                         # Aturan berkas yang diabaikan Git
└── README.md                                          # Dokumentasi repository
```

## Fitur Utama

- **Tema Terang & Gelap:** Tombol matahari/bulan di navbar dengan transisi *Hybrid Liquid Ink + Radial Reveal* tiga fase (View Transitions API dengan fallback *cross-fade*), adaptasi pencahayaan serta foto profil khusus Dark Mode, penyimpanan preferensi di `localStorage` (`theme`), dan mode cetak yang selalu terang.
- **Dwi Bahasa (ID / EN):** Satu tombol bendera di navbar dengan tooltip melayang saat hover/fokus keyboard, animasi *text scramble* pada judul yang terlihat, deteksi awal dari `navigator.languages`, penyimpanan di `localStorage` (`lang`), serta pembaruan otomatis tautan unduhan CV dan metadata halaman.
- **Sistem Motion:** Token durasi dan easing ada di `:root` (`--m-*` di `css/style.css`): micro 150ms, tombol 140ms, hover 180ms, kartu 220ms, menu/dialog 260ms, reveal 400ms. Hanya `transform` dan `opacity` yang jadi animasi utama. Reveal saat scroll memakai `IntersectionObserver` (sekali jalan, stagger 60ms), hero hanya berjalan sekali saat dimuat, dan tidak ada animasi ambient yang berjalan terus.
- **Aksesibilitas & Performa:** Mendukung `prefers-reduced-motion`, navigasi keyboard, serta format gambar modern (AVIF/WebP dengan fallback PNG).

## Menjalankan Secara Lokal

**Menggunakan Python (tanpa instalasi):**

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000`.

**Menggunakan Node.js (Express):**

```bash
npm install
npm start
```

Buka `http://localhost:3000`.

## Publikasi GitHub Pages

Seluruh path aset memakai tautan relatif terhadap `index.html`, sehingga langsung kompatibel dengan GitHub Pages (baik domain kustom maupun subpath seperti `/My-cv-shakti/`). Aktifkan **Settings → Pages → Deploy from a branch** pada branch utama folder `/ (root)`.
