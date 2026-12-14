# Changelog

Catatan perubahan proyek **My CV Shakti** dari awal penataan repositori hingga versi siap produksi saat ini (berdasarkan riwayat pengembangan pada workspace).

## [1.3.0] — Final Polish (Quality, Performance & Production Readiness)

### Ditambahkan
- **SEO & Social Metadata (`index.html`):** Menambahkan tag Open Graph (`og:site_name`, `og:image`, `og:image:width`, `og:image:height`, `og:image:alt`), Twitter/X Card (`summary_large_image`), skema data terstruktur `Schema.org Person` (`application/ld+json`), serta injeksi runtime `rel="canonical"` dan `og:url` di skrip Phase 0 agar kompatibel dengan custom domain maupun subpath GitHub Pages.
- **Kebijakan Perayapan (`robots.txt`):** Menambahkan `robots.txt` (`User-agent: *`, `Allow: /`) dan memperbarui daftar file di `README.md`.
- **Catatan Perubahan (`CHANGELOG.md`):** Mendokumentasikan seluruh riwayat perubahan proyek serta memblokir akses HTTP publiknya melalui `BLOCKED_FILES` di `server.js`.

### Diubah
- **Kontras Aksesibilitas (`css/style.css`):** Menyesuaikan token hover kotak kontak (`--contact-hover-from: #1f3dc4`, `--contact-hover-to: #3159db`, `--contact-kicker-hover: #eef3ff`, `--contact-muted-hover: #f2f6ff`) sehingga rasio kontras memenuhi standar WCAG AA (`5.28:1 – 8.32:1`) di seluruh area gradien.
- **Prioritas Muat Foto Profil (`index.html`):** Menghapus atribut `fetchpriority` statis pada kedua tag `<img>` potret agar `<link rel="preload" as="image" fetchpriority="high">` dari Phase 0 secara eksklusif memprioritaskan foto profil tema aktif tanpa perebutan bandwidth di Dark Mode.
- **Konsistensi Bahasa Fallback (`index.html`):** Menyamakan teks awal no-JS pada `footer.tag` menjadi Bahasa Indonesia (*"CV & Portofolio Pribadi."*).

---

## [1.2.0] — Codebase Refactoring (Phase 1 – Phase 4)

### Phase 4 — Dokumentasi & Housekeeping
- **Sinkronisasi `README.md`:** Memperbarui struktur folder (`css/doodles.css`, `assets/videos/bantuin-doc-promo.mp4`, `bun.lock`, `metadata.json`), dokumentasi token CSS (`--ease`, `--ease-out`, `--ease-cinematic`, `--theme-dur`), timing animasi, dan perilaku `IntersectionObserver`.
- **Audit Repository:** Memverifikasi keselarasan `package.json`, `bun.lock`, `.gitignore`, serta memastikan seluruh aset terhubung dan bebas dari berkas sementara/duplikat.

### Phase 3 — Pembersihan JavaScript & Edge Case UX
- **Event Dispatcher & Config Terpusat (`js/script.js`):** Menyatukan listener `i18n:change` dan `prefers-reduced-motion` (`onI18nChange`, `onReducedMotionChange`), serta membaca durasi `--theme-dur` dan warna `--paper` langsung dari CSS dengan cache per tema (`paperCache`).
- **Aksesibilitas Tombol Tema Dinamis (`index.html`, `js/i18n.js`, `js/script.js`):** Mengganti kunci `nav.theme` menjadi `nav.themeToDark` dan `nav.themeToLight` di kamus `id`/`en`, lalu menyinkronkan `aria-label` dan `aria-pressed` saat tema atau bahasa berubah.
- **Optimasi Animasi Ambient Offscreen (`js/script.js`, `css/style.css`):** Menggabungkan pemantauan `.hero` dan `.contact-box` ke dalam satu `IntersectionObserver` (`ambientIo`), menambahkan `.contact-box.is-paused::before`, serta melakukan cleanup otomatis saat `prefers-reduced-motion` aktif.
- **Refaktor Dialog Sertifikat (`js/script.js`):** Menghilangkan penggunaan `innerHTML` pada `#certBody`, membangun pratinjau `<object>` via DOM API, memindahkan fokus ke tombol tutup saat modal dibuka, memperbarui bahasa secara in-place saat terbuka tanpa memuat ulang PDF, dan mengembalikan fokus ke pemicu saat ditutup.

### Phase 2 — Konsolidasi CSS & Pemisahan Doodle
- **Ekstraksi Doodle SVG (`css/doodles.css`, `index.html`):** Memindahkan 9 pola SVG doodle (`.cb-doodle--*`, `.sk-doodle--*`) dari `css/style.css` ke `css/doodles.css` yang dimuat secara non-blocking (`media="print" onload="this.media='all'"`), mengurangi ukuran `css/style.css` sekitar 32%.
- **Tokenisasi & Urutan Breakpoint (`css/style.css`):** Memusatkan token warna, shadow, gradien kontak, dan pencahayaan potret Dark Mode di `:root` / `@media screen { :root[data-theme="dark"] }`, menggabungkan selector yang berulang, serta menata media query responsif secara menurun (`960px` → `360px`).

### Phase 1 — Perbaikan Fungsional & Aset Kritis
- **Video Promo (`assets/videos/bantuin-doc-promo.mp4`, `index.html`, `js/i18n.js`):** Menambahkan video promo ke-3 beserta kartu galeri dan terjemahan `video.promo.*`.
- **Perbaikan Reveal Footer (`index.html`):** Menghapus `data-reveal` dari `<footer>` agar bagian bawah halaman tidak pernah tertahan di `opacity: 0`.
- **Preload Foto Adaptif (`index.html`):** Mengganti preload statis foto Light Mode dengan injeksi preload di Phase 0 sesuai tema awal pengguna (`profile-dark.webp` atau `profile-light.avif`).
- **Optimasi Gambar Lossless (`assets/images/`):** Mengompres ulang `profile-light.png` dan `profile-dark.png` secara lossless tanpa mengubah resolusi maupun transparansi alpha.

---

## [1.1.0] — Pembaruan Desain, Bahasa & Transisi Tema

- **Transisi *Hybrid Liquid Ink + Radial Reveal* (`js/script.js`, `css/style.css`):** Mengimplementasikan transisi Light Mode ↔ Dark Mode tiga fase (*Initial Expansion*, *Liquid Diffusion*, *Final Reveal*) dari koordinat aktual tombol tema menggunakan View Transitions API + masking radial organik dengan easing sinematik (`cubic-bezier(0.22, 1, 0.36, 1)`) dan fallback *cross-fade*.
- **Sinkronisasi Foto Light/Dark Mode (`index.html`, `css/style.css`, `assets/images/`):** Menyelaraskan foto profil Light dan Dark Mode dengan penyesuaian pencahayaan Dark Mode serta preload/decode gambar alternatif.
- **Toggle Bahasa Tunggal (`index.html`, `css/style.css`, `js/i18n.js`, `js/script.js`):** Menggabungkan pemilih bahasa menjadi satu tombol bendera (ID / EN) dengan tooltip *frosted glass* saat hover/fokus keyboard dan efek *text scramble* pada judul yang terlihat di viewport.

---

## [1.0.0] — Struktur Awal & Fondasi Website

- **Struktur Repository Statis & Kompatibel GitHub Pages:** Penataan folder berbasis fungsi (`assets/images/`, `assets/videos/`, `assets/icons/`, `assets/documents/`, `css/`, `js/`) dengan path relatif dari `index.html` serta dukungan server lokal (`server.js`, `package.json`).
- **Fitur Inti CV & Portofolio:** Halaman profil dwi-bahasa (ID/EN), ringkasan profesional, riwayat pendidikan & pengalaman, daftar keahlian interaktif dengan doodle spotlight, galeri video showcase vertikal (9:16), modal pratinjau sertifikat PDF, serta tautan unduh/cetak CV PDF versi Indonesia dan Inggris.
