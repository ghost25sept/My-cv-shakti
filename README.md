# My CV Shakti

Website CV dan portofolio pribadi **Shakti Puja Hariyanto**. Dibangun sebagai situs statis bilingual (Bahasa Indonesia & Inggris) dengan HTML, CSS, dan JavaScript murni sehingga siap langsung dipublikasikan melalui **GitHub Pages**.

## Struktur Folder

```text
.
├── index.html                                         # Halaman utama (entry point GitHub Pages)
├── css/
│   ├── style.css                                      # Gaya utama, token tema & motion, animasi, responsif, dan mode cetak
│   └── doodles.css                                    # 9 pola SVG doodle (kontak & keahlian), dimuat non-blocking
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
│   │   └── bantuin-doc-promo.mp4                      # Video promo layanan bantuin.doc
│   └── documents/
│       ├── cv-shakti-puja-hariyanto-id.pdf            # CV PDF versi Bahasa Indonesia
│       ├── cv-shakti-puja-hariyanto-en.pdf            # CV PDF versi Bahasa Inggris
│       └── sertifikat-kompetensi.pdf                  # Pratinjau & unduhan sertifikat kompetensi
├── server.js                                          # Server statis lokal (Node.js / Express, port 3000)
├── package.json                                       # Konfigurasi skrip lokal (dev, start, build, lint)
├── bun.lock                                           # Lockfile dependensi lokal (express)
├── metadata.json                                      # Metadata nama dan deskripsi aplikasi
├── robots.txt                                         # Aturan perayapan mesin pencari
├── .gitignore                                         # Aturan berkas yang diabaikan Git
├── README.md                                          # Dokumentasi repository
└── CHANGELOG.md                                       # Catatan riwayat perubahan proyek
```

## Fitur Utama

- **Tema Terang & Gelap:** Tombol matahari/bulan di navbar dengan `aria-label` dinamis (`nav.themeToDark` / `nav.themeToLight`) dan `aria-pressed`, transisi *Hybrid Liquid Ink + Radial Reveal* tiga fase (`--theme-dur: 960ms`, View Transitions API dengan fallback *cross-fade*), adaptasi pencahayaan serta foto profil khusus Dark Mode, penyimpanan preferensi di `localStorage` (`theme`), dan mode cetak yang selalu terang.
- **Dwi Bahasa (ID / EN):** Satu tombol bendera di navbar dengan tooltip melayang saat hover/fokus keyboard, animasi *text scramble* pada judul yang terlihat, deteksi awal dari `navigator.languages`, penyimpanan di `localStorage` (`lang`), serta pembaruan otomatis tautan unduhan CV, label aksesibilitas, dan metadata halaman.
- **Sistem Motion:** Token kurva & durasi terpusat di `:root` (`css/style.css`: `--ease`, `--ease-out`, `--ease-cinematic`, `--theme-dur: 960ms`). Reveal saat scroll (`[data-reveal]`) memakai `IntersectionObserver` sekali jalan (`rise 1.28s`, stagger `125ms`), intro hero berjalan sekali saat dimuat (`rise`, `wordUp`, `reveal-clip`, `zoom-settle`), sedangkan animasi ambient halus (`drift` pada hero & kotak kontak) dijeda otomatis saat berada di luar viewport melalui `IntersectionObserver` (`.is-paused`) dan berhenti sepenuhnya pada mode `prefers-reduced-motion`.
- **Aksesibilitas & Performa:** Mendukung `prefers-reduced-motion`, `prefers-reduced-transparency`, navigasi keyboard, manajemen fokus modal pratinjau sertifikat (fokus ke tombol tutup saat dibuka, pembaruan bahasa in-place tanpa memuat ulang PDF, dan pengembalian fokus ke pemicu saat ditutup), preload adaptif foto profil sesuai tema awal, pemuatan non-blocking `css/doodles.css`, serta format gambar modern (AVIF/WebP dengan fallback PNG).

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

Buka `http://localhost:3000`. Pemeriksaan sintaks JS lokal dapat dijalankan dengan `npm run lint`.

## Publikasi GitHub Pages

Seluruh path aset memakai tautan relatif terhadap `index.html`, sehingga langsung kompatibel dengan GitHub Pages (baik domain kustom maupun subpath seperti `/My-cv-shakti/`). Aktifkan **Settings → Pages → Deploy from a branch** pada branch utama folder `/ (root)`.
