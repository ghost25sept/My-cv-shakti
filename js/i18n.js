/* ==========================================================
   Bilingual support (Bahasa Indonesia / English)
   - Texts live in the two dictionaries below; index.html only carries the
     data-i18n / data-i18n-attr hooks (and Indonesian text as the no-JS fallback).
   - Language = saved manual choice (localStorage "lang"), else browser preference
     (navigator.languages), else English. IP / location is never used.
   - Names, company names, product names, URLs and usernames are not in the dictionaries.
   ========================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'lang';
  var SUPPORTED = ['id', 'en'];
  var FALLBACK = 'en';

  /* ---------- Dictionaries ---------- */
  var DICT = {

    /* ===== Bahasa Indonesia ===== */
    id: {
      'meta.title': 'Shakti Puja Hariyanto | CV & Portofolio',
      'meta.description': 'CV dan portofolio Shakti Puja Hariyanto, kreator konten digital di bidang teknologi dan AI, Kab. Malang, Jawa Timur.',
      'meta.ogTitle': 'Shakti Puja Hariyanto | CV & Portofolio',
      'meta.ogDescription': 'CV dan portofolio Shakti Puja Hariyanto, kreator konten digital di bidang teknologi dan AI.',
      'meta.ogLocale': 'id_ID',

      'skip': 'Lewati ke konten utama',

      'nav.brandLabel': 'Shakti Puja Hariyanto, kembali ke beranda',
      'nav.label': 'Navigasi utama',
      'nav.about': 'Tentang',
      'nav.education': 'Pendidikan',
      'nav.experience': 'Pengalaman',
      'nav.skills': 'Keahlian',
      'nav.portfolio': 'Portofolio',
      'nav.contact': 'Kontak',
      'nav.themeToDark': 'Aktifkan Dark Mode',
      'nav.themeToLight': 'Aktifkan Light Mode',
      'nav.menuOpen': 'Buka menu navigasi',
      'nav.menuClose': 'Tutup menu navigasi',
      'lang.toggleLabel': 'Bahasa Indonesia — ganti ke English',
      'lang.current': 'Bahasa Indonesia',
      'lang.switchHint': 'Ganti ke English',

      'hero.eyebrow': 'Curriculum Vitae & Portofolio',
      'hero.h1Label': 'Halo, saya Shakti Puja Hariyanto.',
      'hero.greet': 'Halo, saya',
      'hero.lead': 'Saya memiliki minat besar pada teknologi, komputer, dan kecerdasan buatan (AI). Saya senang mengeksplorasi teknologi digital, bermain game, serta membuat konten dan video berbasis AI.',
      'hero.contact': 'Hubungi Saya',
      'hero.download': 'Unduh / Cetak CV PDF',
      'hero.cvFile': 'assets/documents/cv-shakti-puja-hariyanto-id.pdf',
      'hero.cvDownload': 'CV_Shakti_Puja_Hariyanto.pdf',
      'hero.location': 'Kab. Malang, Jawa Timur',
      'hero.degree': 'Lulusan Teknik Geomatika',
      'hero.photoAlt': 'Foto profil Shakti Puja Hariyanto',

      'about.kicker': 'Profil',
      'about.title': 'Tentang Saya',
      'about.desc': 'Latar belakang, minat, dan fokus pengembangan profesional saya.',
      'about.summaryTitle': 'Ringkasan Profesional',
      'about.summary': 'Saya adalah lulusan Teknik Geomatika yang memiliki ketertarikan besar terhadap perkembangan teknologi, komputer, dan kecerdasan buatan (AI). Saya senang mempelajari hal baru, mengeksplorasi perangkat dan aplikasi digital, serta mengembangkan kreativitas melalui pembuatan konten dan video berbasis AI. Di waktu luang, saya menikmati bermain game dan bereksperimen dengan berbagai teknologi. Saya juga mengembangkan aktivitas kreatif dan layanan digital melalui bantuin.doc.',
      'about.residence': 'Domisili',
      'about.residenceValue': 'Kab. Malang, Jawa Timur',
      'about.phone': 'Telepon',
      'about.social': 'Media Sosial',
      'about.instagram': 'Instagram (Pribadi)',

      'edu.kicker': 'Latar Belakang',
      'edu.title': 'Pendidikan',
      'edu.desc': 'Pendidikan formal dan pelatihan yang membentuk dasar pengetahuan serta keterampilan saya.',
      'edu.smk.place': 'Teknik Geomatika · Malang',
      'edu.smk.desc': 'Mengikuti seminar motivasi kesiapan menghadapi dunia kerja dan kegiatan OSIS.',

      'exp.kicker': 'Perjalanan Profesional',
      'exp.title': 'Pengalaman',
      'exp.desc': 'Pengalaman di bidang layanan, administrasi, geomatika, serta pengembangan layanan dan konten digital.',
      'exp.shopee.date': '2025 – Sekarang',
      'exp.shopee.title': 'Mitra Pengemudi ShopeeFood',
      'exp.shopee.desc': 'Menjalankan layanan pengantaran pesanan makanan dan menjaga komunikasi serta pelayanan kepada pelanggan.',
      'exp.freelance.date': 'Freelance · Sekarang',
      'exp.freelance.title': 'Jasa Perapian Dokumen Skripsi & Tesis',
      'exp.freelance.place': 'Layanan mandiri',
      'exp.freelance.desc': 'Membantu merapikan dan memformat dokumen akademik, termasuk pengaturan tata letak dan konsistensi format dokumen.',
      'exp.pkl.title': 'Peserta Praktik Kerja Industri',
      'exp.pkl.desc': 'Membantu pengecekan kelengkapan alat kerja, mendampingi surveyor mengukur titik bangunan dan tanah, serta menginput data pengukuran ke Microsoft Word dan Excel.',
      'exp.training.title': 'Pelatihan Kerja',
      'exp.training.desc': 'Mengikuti pelatihan penggunaan Microsoft Office, meliputi Word, Excel, dan PowerPoint.',

      'skills.kicker': 'Kompetensi',
      'skills.title': 'Keahlian',
      'skills.desc': 'Keterampilan teknis dan digital yang saya gunakan dalam pekerjaan serta proyek.',
      'skills.computer': 'Pengoperasian Komputer',
      'skills.content': 'Pembuatan Konten Digital',
      'skills.ai': 'Eksplorasi Tools AI',
      'skills.documents': 'Pengolahan Dokumen',

      'port.kicker': 'Karya & Pencapaian',
      'port.title': 'Portofolio dan Sertifikat',
      'port.desc': 'Pilihan karya, proyek digital, dan sertifikasi yang menjadi bagian dari perjalanan saya.',
      'port.ai.title': 'Video & Konten AI',
      'port.ai.desc': 'Eksperimen dan karya video berbasis AI yang dikembangkan untuk konten digital bantuin.doc.',
      'port.bantuin.desc': 'Proyek pengembangan konten edukasi teknologi, tutorial Microsoft Office, dan layanan bantuan dokumen.',
      'port.cert.title': 'Sertifikasi Kompetensi',
      'port.cert.desc': 'Practical Office Advance (2023), Pengolahan Data Excel untuk Juru Tata Usaha Pembukuan (2022), dan Administrasi & Pengelolaan Aktivitas Kantor (2023).',
      'port.cert.link': 'Lihat Sertifikat',

      'video.title': 'Pratinjau Video AI & Konten Digital',
      'video.desc': 'Pilihan video edukasi dan konten digital.',
      'video.v2.aria': 'Word Hacks EP002: Membuat Daftar Isi Otomatis',
      'video.v2.title': 'Membuat Daftar Isi Otomatis',
      'video.v2.desc': 'Video edukasi tentang penggunaan Heading dan daftar isi otomatis di Microsoft Word.',
      'video.v6.aria': 'Word Hacks EP006: Cara Menghilangkan Halaman Kosong',
      'video.v6.title': 'Cara Menghilangkan Halaman Kosong',
      'video.v6.desc': 'Video edukasi singkat untuk mengatasi halaman kosong di Microsoft Word.',
      'video.promo.aria': 'bantuin.doc: Video Promo Layanan bantuin.doc',
      'video.promo.title': 'Layanan bantuin.doc',
      'video.promo.desc': 'Video promosi layanan bantuan dan perapian dokumen.',

      'contact.kicker': 'Mari Terhubung',
      'contact.title': 'Terima kasih telah berkunjung.',
      'contact.desc': 'Saya terbuka untuk kesempatan dan kolaborasi yang relevan.',
      'contact.email': 'Kirim Email',

      'cert.title': 'Sertifikat Kompetensi',
      'cert.newTab': 'Buka di tab baru',
      'cert.close': 'Tutup pratinjau sertifikat',
      'cert.previewLabel': 'Pratinjau sertifikat (PDF)',
      'cert.noPreview': 'Pratinjau PDF tidak didukung di browser ini.',
      'cert.open': 'Buka sertifikat ↗',

      'footer.tag': 'CV & Portofolio Pribadi.',
      'footer.top': 'Kembali ke atas ↑'
    },

    /* ===== English ===== */
    en: {
      'meta.title': 'Shakti Puja Hariyanto | CV & Portfolio',
      'meta.description': 'CV and portfolio of Shakti Puja Hariyanto, a digital content creator in technology and AI, based in Malang Regency, East Java.',
      'meta.ogTitle': 'Shakti Puja Hariyanto | CV & Portfolio',
      'meta.ogDescription': 'CV and portfolio of Shakti Puja Hariyanto, a digital content creator in technology and AI.',
      'meta.ogLocale': 'en_US',

      'skip': 'Skip to main content',

      'nav.brandLabel': 'Shakti Puja Hariyanto, back to home',
      'nav.label': 'Main navigation',
      'nav.about': 'About',
      'nav.education': 'Education',
      'nav.experience': 'Experience',
      'nav.skills': 'Skills',
      'nav.portfolio': 'Portfolio',
      'nav.contact': 'Contact',
      'nav.themeToDark': 'Switch to Dark Mode',
      'nav.themeToLight': 'Switch to Light Mode',
      'nav.menuOpen': 'Open navigation menu',
      'nav.menuClose': 'Close navigation menu',
      'lang.toggleLabel': 'English — switch to Indonesian',
      'lang.current': 'English',
      'lang.switchHint': 'Switch to Indonesian',

      'hero.eyebrow': 'Curriculum Vitae & Portfolio',
      'hero.h1Label': 'Hi, I’m Shakti Puja Hariyanto.',
      'hero.greet': 'Hi, I’m',
      'hero.lead': 'I have a strong interest in technology, computers, and artificial intelligence (AI). I enjoy exploring digital technology, playing games, and creating AI-based content and videos.',
      'hero.contact': 'Contact Me',
      'hero.download': 'Download / Print CV PDF',
      'hero.cvFile': 'assets/documents/cv-shakti-puja-hariyanto-en.pdf',
      'hero.cvDownload': 'CV_Shakti_Puja_Hariyanto_EN.pdf',
      'hero.location': 'Malang Regency, East Java',
      'hero.degree': 'Geomatics Engineering Graduate',
      'hero.photoAlt': 'Profile photo of Shakti Puja Hariyanto',

      'about.kicker': 'Profile',
      'about.title': 'About Me',
      'about.desc': 'My background, interests, and professional development focus.',
      'about.summaryTitle': 'Professional Summary',
      'about.summary': 'I am a Geomatics Engineering graduate with a strong interest in technology, computers, and artificial intelligence (AI). I enjoy learning new things, exploring digital devices and applications, and developing my creativity by producing AI-based content and videos. In my spare time, I like playing games and experimenting with different technologies. I also run creative activities and digital services through bantuin.doc.',
      'about.residence': 'Location',
      'about.residenceValue': 'Malang Regency, East Java',
      'about.phone': 'Phone',
      'about.social': 'Social Media',
      'about.instagram': 'Instagram (Personal)',

      'edu.kicker': 'Background',
      'edu.title': 'Education',
      'edu.desc': 'The formal education and training that built the foundation of my knowledge and skills.',
      'edu.smk.place': 'Geomatics Engineering · Malang',
      'edu.smk.desc': 'Attended a motivational seminar on work readiness and took part in student council (OSIS) activities.',

      'exp.kicker': 'Professional Journey',
      'exp.title': 'Experience',
      'exp.desc': 'Experience in service, administration, and geomatics, as well as developing digital services and content.',
      'exp.shopee.date': '2025 – Present',
      'exp.shopee.title': 'ShopeeFood Driver Partner',
      'exp.shopee.desc': 'Deliver food orders while keeping in touch with customers and providing good service.',
      'exp.freelance.date': 'Freelance · Present',
      'exp.freelance.title': 'Undergraduate & Master’s Thesis Formatting Service',
      'exp.freelance.place': 'Independent service',
      'exp.freelance.desc': 'Help tidy up and format academic documents, including page layout and consistent formatting.',
      'exp.pkl.title': 'Industrial Internship Participant',
      'exp.pkl.desc': 'Helped check that work equipment was complete, accompanied surveyors in measuring building and land points, and entered the measurement data into Microsoft Word and Excel.',
      'exp.training.title': 'Job Training',
      'exp.training.desc': 'Completed training in Microsoft Office, covering Word, Excel, and PowerPoint.',

      'skills.kicker': 'Competencies',
      'skills.title': 'Skills',
      'skills.desc': 'The technical and digital skills I use in my work and projects.',
      'skills.computer': 'Computer Operation',
      'skills.content': 'Digital Content Creation',
      'skills.ai': 'AI Tools Exploration',
      'skills.documents': 'Document Processing',

      'port.kicker': 'Work & Achievements',
      'port.title': 'Portfolio & Certificates',
      'port.desc': 'A selection of work, digital projects, and certifications from my journey.',
      'port.ai.title': 'AI Video & Content',
      'port.ai.desc': 'Experiments and AI-based video work developed for the bantuin.doc digital content.',
      'port.bantuin.desc': 'A project developing technology education content, Microsoft Office tutorials, and document assistance services.',
      'port.cert.title': 'Competency Certifications',
      'port.cert.desc': 'Practical Office Advance (2023), Excel Data Processing for Bookkeeping Administrative Clerks (2022), and Office Administration & Activity Management (2023).',
      'port.cert.link': 'View Certificates',

      'video.title': 'AI Video & Digital Content Preview',
      'video.desc': 'A selection of educational videos and digital content.',
      'video.v2.aria': 'Word Hacks EP002: Creating an Automatic Table of Contents',
      'video.v2.title': 'Creating an Automatic Table of Contents',
      'video.v2.desc': 'An educational video on using Headings and the automatic table of contents in Microsoft Word.',
      'video.v6.aria': 'Word Hacks EP006: How to Remove a Blank Page',
      'video.v6.title': 'How to Remove a Blank Page',
      'video.v6.desc': 'A short educational video on getting rid of blank pages in Microsoft Word.',
      'video.promo.aria': 'bantuin.doc: bantuin.doc Services Promo Video',
      'video.promo.title': 'bantuin.doc Services',
      'video.promo.desc': 'A promotional video for the document assistance and formatting services.',

      'contact.kicker': 'Let’s Connect',
      'contact.title': 'Thank you for visiting.',
      'contact.desc': 'I’m open to relevant opportunities and collaborations.',
      'contact.email': 'Send Email',

      'cert.title': 'Competency Certificates',
      'cert.newTab': 'Open in new tab',
      'cert.close': 'Close certificate preview',
      'cert.previewLabel': 'Certificate preview (PDF)',
      'cert.noPreview': 'PDF preview is not supported in this browser.',
      'cert.open': 'Open certificate ↗',

      'footer.tag': 'Personal CV & Portfolio.',
      'footer.top': 'Back to top ↑'
    }
  };

  /* ---------- Language selection ---------- */
  var doc = document;
  var current = FALLBACK;

  function normalize(tag) {
    var code = String(tag || '').toLowerCase().split('-')[0];
    return code === 'in' ? 'id' : code; /* legacy code for Indonesian */
  }

  function saved() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(v) > -1 ? v : null;
    } catch (e) { return null; }
  }

  function detect() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var code = normalize(list[i]);
      if (SUPPORTED.indexOf(code) > -1) return code;
    }
    return FALLBACK;
  }

  function t(key, fallback) {
    var d = DICT[current];
    if (d && Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    return fallback === undefined ? key : fallback;
  }

  /* ---------- Apply to the page ---------- */
  function apply(lang, isUser) {
    var prev = current;
    current = lang;
    doc.documentElement.setAttribute('lang', lang);

    Array.prototype.forEach.call(doc.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      if (DICT[lang][key] !== undefined) el.textContent = DICT[lang][key];
    });

    /* data-i18n-attr="aria-label:nav.label;content:meta.description" */
    Array.prototype.forEach.call(doc.querySelectorAll('[data-i18n-attr]'), function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 1) return;
        var attr = pair.slice(0, i).trim(), key = pair.slice(i + 1).trim();
        if (DICT[lang][key] !== undefined) el.setAttribute(attr, DICT[lang][key]);
      });
    });

    var toggleBtn = doc.getElementById('langBtn');
    if (toggleBtn) toggleBtn.setAttribute('data-lang', lang);

    doc.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: lang, prev: prev, user: !!isUser } }));
  }

  function setLang(lang, persist) {
    if (SUPPORTED.indexOf(lang) < 0) return;
    if (persist) { try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {} }
    if (lang !== current || !persist) apply(lang, persist);
  }

  window.i18n = {
    t: t,
    get lang() { return current; },
    set: function (lang) { setLang(lang, true); },
    dictionaries: DICT
  };

  /* Single flag toggle: clicking switches smoothly between ID and EN */
  var langToggle = doc.getElementById('langBtn');
  if (langToggle) {
    langToggle.addEventListener('click', function () { setLang(current === 'id' ? 'en' : 'id', true); });
  }

  apply(saved() || detect(), false);
})();
