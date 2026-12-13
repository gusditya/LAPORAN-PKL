const state = {
    chapters: [],
    activeChapter: 0,
    activeSection: 0,
    sectionCache: new Map(),
    fontSize: Math.min(20, Math.max(16, Number(localStorage.getItem("reader-font-size")) || 16)),
    searchReturnFocus: null,
    galleryIndex: 0,
};

const gallerySlides = [
    {
        src: "./assets/report/expo-2026.jpg",
        width: 1600,
        height: 900,
        alt: "Peserta dan panitia One Step Solution Bali dalam International Education EXPO 2026",
        title: "International Education EXPO 2026",
        description: "Diselenggarakan di Four Star Renon dan dihadiri hampir 500 peserta.",
    },
    {
        src: "./assets/report/annual-meeting.jpg",
        width: 1600,
        height: 900,
        alt: "Tim One Step Solution Bali dalam kegiatan meeting tahunan",
        title: "Meeting tahunan dan evaluasi kinerja",
        description: "Membahas kinerja, progres ke depan, dan langkah untuk meningkatkan income.",
    },
    {
        src: "./assets/report/online-campus-meeting.jpg",
        width: 1600,
        height: 900,
        alt: "Peserta mengikuti meeting online dengan perwakilan kampus luar negeri",
        title: "Meeting online bersama kampus internasional",
        description: "Sosialisasi dan diskusi virtual tentang program serta informasi kampus luar negeri.",
    },
    {
        src: "./assets/report/school-outreach.jpg",
        width: 1600,
        height: 900,
        objectPosition: "center 78%",
        alt: "Siswa mengikuti sosialisasi program studi di ruang kelas",
        title: "Sosialisasi program studi di sekolah",
        description: "Presentasi langsung untuk mengenalkan program studi dan peluang pendidikan internasional kepada siswa SMA/SMK.",
    },
    {
        src: "./assets/report/oss-team.jpg",
        width: 1600,
        height: 900,
        alt: "Tim dan peserta berfoto bersama setelah kegiatan edukasi",
        title: "Kolaborasi bersama peserta kegiatan",
        description: "Dokumentasi kebersamaan tim dan peserta dalam kegiatan pendidikan internasional.",
    },
];

const experienceItems = [
    {
        title: "Public Speaking & Sosialisasi Sekolah",
        category: "Komunikasi",
        icon: "message",
        description: "Melaksanakan berbagai kegiatan sosialisasi dan presentasi program studi secara langsung ke berbagai sekolah tingkat SMA/SMK.",
    },
    {
        title: "Komunikasi & Manajemen Event Internasional",
        category: "Event internasional",
        icon: "globe",
        description: "Terlibat aktif dalam koordinasi, komunikasi, dan pengorganisasian acara berskala internasional (International Education EXPO) dengan total kehadiran hampir 500 peserta.",
        attendance: 500,
    },
    {
        title: "Komunikasi Lintas Budaya & Meeting Internasional",
        category: "Lintas budaya",
        icon: "conversation",
        description: "Berkomunikasi dan mengikuti meeting dalam bahasa Inggris bersama perwakilan/mitra dari luar negeri untuk membahas program serta informasi kampus internasional.",
    },
    {
        title: "Pengembangan Web Modern (Next.js & Prisma ORM)",
        category: "Pengembangan web",
        icon: "code",
        description: "Mempelajari dan mengimplementasikan arsitektur pengembangan aplikasi web menggunakan framework Next.js serta Prisma ORM untuk pengelolaan dan pemodelan database.",
    },
    {
        title: "UI/UX Design & Prinsip Visual di Figma",
        category: "Desain produk",
        icon: "layers",
        description: "Mendalami perancangan antarmuka di Figma dengan fokus pada penerapan hirarki visual (visual hierarchy), tata letak (layout & grid), kenyamanan visual mata (eye-tracking & whitespace), serta konsistensi desain.",
    },
];

const iconPaths = {
    message: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.7-.9L4 20l1.2-4.1A7.5 7.5 0 1 1 20 11.5Z"></path><path d="M8 11h8M8 14h5"></path>',
    globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>',
    conversation: '<path d="M4 5h12a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-5l-4 3v-3H4a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"></path><path d="M8 9h7M8 12h5"></path>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"></path>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"></path><path d="m3 12 9 5 9-5M3 16l9 5 9-5"></path>',
};

const elements = {
    home: document.querySelector("#home-view"),
    reader: document.querySelector("#reader-view"),
    nav: document.querySelector("#chapter-nav"),
    article: document.querySelector("#chapter-article"),
    progress: document.querySelector("#progress-fill"),
    mobileChapterName: document.querySelector("#mobile-chapter-name"),
    mobileSidebar: document.querySelector("#chapter-sidebar"),
    mobileToggle: document.querySelector("#mobile-chapters-toggle"),
    overlay: document.querySelector("#search-overlay"),
    searchInput: document.querySelector("#search-input"),
    searchResults: document.querySelector("#search-results"),
    searchHint: document.querySelector("#search-hint"),
};

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]);
}

function iconMarkup(name, className = "") {
    return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.layers}</svg>`;
}

function updateAddress(chapter) {
    const section = state.activeSection + 1;
    const hash = chapter === null
        ? "#beranda"
        : state.activeSection === 0
            ? `#topik-${chapter + 1}`
            : `#topik-${chapter + 1}-sub-${section}`;
    if (window.location.hash !== hash) history.replaceState(null, "", hash);
}

function showHome() {
    elements.home.classList.remove("is-hidden");
    elements.reader.classList.add("is-hidden");
    elements.mobileSidebar.classList.remove("is-open");
    elements.mobileToggle.setAttribute("aria-expanded", "false");
    updateAddress(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function setActiveChapter(index, options = {}) {
    const target = Math.min(Math.max(index, 0), state.chapters.length - 1);
    state.activeChapter = target;
    const sections = getChapterSections(target);
    state.activeSection = Math.min(Math.max(options.sectionIndex ?? 0, 0), sections.length - 1);
    elements.home.classList.add("is-hidden");
    elements.reader.classList.remove("is-hidden");
    elements.mobileSidebar.classList.remove("is-open");
    elements.mobileToggle.setAttribute("aria-expanded", "false");
    renderChapter();
    updateAddress(target);
    if (!options.keepScroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

function setActiveSection(index) {
    const sections = getChapterSections(state.activeChapter);
    state.activeSection = Math.min(Math.max(index, 0), sections.length - 1);
    renderChapter();
    updateAddress(state.activeChapter);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderNavigation() {
    elements.nav.innerHTML = state.chapters.map((chapter, index) => `
    <button class="chapter-nav-item${index === state.activeChapter ? " is-active" : ""}" type="button" data-chapter="${index}" aria-current="${index === state.activeChapter ? "page" : "false"}">
      <span class="nav-icon">${iconMarkup(chapter.icon)}</span>
      <span class="nav-item-copy"><strong>${escapeHtml(chapter.title)}</strong><small>${escapeHtml(chapter.subtitle)}</small></span>
    </button>
  `).join("");
    elements.nav.querySelectorAll("[data-chapter]").forEach((button) => {
        button.addEventListener("click", () => setActiveChapter(Number(button.dataset.chapter)));
    });
    document.querySelector("#chapter-count").textContent = `${state.chapters.length} TOPIK`;
    elements.mobileChapterName.textContent = state.chapters[state.activeChapter].title;
}

function isListItem(text) {
    return /^[•·▪●■\uF0B7]\s*/.test(text);
}

function formatReportText(text) {
    const formatted = text.trim()
        .replace(/^BAB\s+(?:I|II|III|IV|V|\d+)\s*/i, "")
        .replace(/^\d+(?:\.\d+)+\s*/i, "")
        .replace(/^\d+\.\s+(?=\S)/, "")
        .replace(/^Gambar\s+\d+(?:\.\d+)+\s*/i, "")
        .replace(/^Tabel\s+\d+(?:\.\d+)+\s*/i, "")
        .replace(/\s+([,;:])/g, "$1")
        .replace(/\(\s+/g, "(")
        .replace(/\s+\)/g, ")")
        .replace(/\)(?=[A-Za-z])/g, ") ")
        .replace(/\s{2,}/g, " ");
    const headingReplacements = new Map([
        ["sejarah nama perusahaan", "Sejarah One Step Solution Bali"],
        ["visi dan misi nama perusahaan", "Visi dan Misi One Step Solution Bali"],
        ["logo nama perusahaan", "Identitas visual"],
        ["struktur organisasi nama perusahaan", "Struktur Organisasi One Step Solution Bali"],
        ["produk nama perusahaan", "Produk One Step Solution Bali"],
    ]);
    return headingReplacements.get(formatted.replace(/\.$/, "").toLocaleLowerCase("id")) ?? formatted;
}

function headingLevel(text, chapterIndex) {
    const normalized = formatReportText(text).replace(/\.$/, "").trim();
    if (chapterIndex === 0) {
        if (/^(?:Sejarah One Step Solution Bali|Visi dan Misi(?: One Step Solution Bali)?|Identitas visual|Struktur Organisasi One Step Solution Bali|Produk One Step Solution Bali)$/i.test(normalized)) return 2;
        if (/^(?:Visi|Misi|Deskripsi Tugas)$/i.test(normalized)) return 3;
        if (/^(?:Direktur|Human Resources Development|Admin Supervisor|IT Supervisor|Creative Supervisor|Admission|Consultant|English Teacher|Regional Marketing|Marketing|Assistant):$/i.test(normalized)) return 4;
        if (/^(?:[a-z]\.\s*Study Overseas|English Course)/i.test(normalized)) return 3;
    }
    if (chapterIndex === 1) {
        if (/^(?:Rencana Kegiatan|Pelaksanaan Praktik Kerja Lapangan|Ringkasan Tugas|Deskripsi tugas yang dilaksanakan)/i.test(normalized)) {
            return /^(?:Rencana Kegiatan|Pelaksanaan Praktik Kerja Lapangan)$/i.test(normalized) ? 2 : 3;
        }
        if (/^(?:Redesign & Development|Redesign Website|Membuat Design Website)/i.test(normalized)) return 2;
        if (/^Tahap\b/i.test(normalized)) return 3;
        if (/^(?:Pembuatan Design System|Implementasi Halaman|Menu Utama|Manajemen Konten|Sistem & Pengaturan|Penerapan Visual|Halaman Dashboard|Halaman Manajemen|Pemetaan Struktur Halaman|Penentuan Palet Warna|Variasi Kartu Data|Kartu Jurusan|Kartu Statistik|Penyusunan Tata Letak|Penerapan Visual Data)/i.test(normalized)) return 4;
    }
    if (chapterIndex === 2) {
        if (/^(?:Kesimpulan|Saran)$/i.test(normalized)) return 2;
        if (/^Saran untuk (?:Perusahaan|Sekolah)$/i.test(normalized)) return 3;
    }
    return 0;
}

function renderParagraph(text, chapterIndex) {
    const normalized = formatReportText(text.replace(/^[•·▪●■\uF0B7]\s*/, ""));
    if (!normalized.trim()) return "";
    const level = headingLevel(normalized, chapterIndex);
    if (level) return `<h${level} class="inline-heading">${escapeHtml(normalized)}</h${level}>`;
    if (isListItem(text)) return `<li>${escapeHtml(normalized)}</li>`;
    const lead = normalized.match(/^([^:]{3,88}):\s+(.+)$/);
    if (lead) return `<p><strong class="paragraph-lead">${escapeHtml(lead[1])}:</strong> ${escapeHtml(lead[2])}</p>`;
    return `<p>${escapeHtml(normalized)}</p>`;
}

function isMonthHeading(text) {
    return /^[a-e]\.\s*Bulan\s+/i.test(text.trim());
}

function renderActivityGroup(blocks, startIndex) {
    const match = blocks[startIndex].text.trim().match(/^[a-e]\.\s*Bulan\s+(.+)$/i);
    const activities = [];
    let source = "";
    let index = startIndex + 1;

    while (index < blocks.length) {
        const block = blocks[index];
        if (block.type === "text" && (isMonthHeading(block.text) || /^3\.2\.2\b/i.test(block.text.trim()))) break;
        if (block.type === "text") {
            const text = block.text.trim();
            if (/^Sumber\s*:/i.test(text)) source = formatReportText(text);
            else if (text && !/^Tabel\s/i.test(text) && !/^(?:NO|Kegiatan|\d+)$/i.test(text)) activities.push(text);
        }
        index += 1;
    }

    const items = activities.map((activity) => `
      <tr><td>${escapeHtml(formatReportText(activity))}</td></tr>
    `).join("");
    const html = `
      <section class="activity-group" aria-label="Kegiatan bulan ${escapeHtml(match[1])}">
        <div class="activity-heading"><span class="activity-label">RINGKASAN KEGIATAN</span><h3>${escapeHtml(match[1])}</h3></div>
        <div class="activity-table-wrap">
          <table class="activity-table">
            <thead><tr><th scope="col">Aktivitas</th></tr></thead>
            <tbody>${items}</tbody>
          </table>
        </div>
        ${source ? `<p class="activity-source">${escapeHtml(source)}</p>` : ""}
      </section>
    `;
    return { html, nextIndex: index };
}

function renderContent(chapter) {
    let html = "";
    let listOpen = false;
    let listMode = false;
    const chapterIndex = state.chapters.indexOf(chapter);
    const closeList = () => {
        if (listOpen) html += "</ul>";
        listOpen = false;
    };

    for (let index = 0; index < chapter.blocks.length; index += 1) {
        const block = chapter.blocks[index];
        if (block.type === "image") {
            closeList();
            const next = chapter.blocks[index + 1];
            const caption = block.caption || (next?.type === "text" && /^Gambar\s/i.test(next.text) ? next.text : "");
            const imageSource = block.src.replace(/^\.\.\/assets\//, "./assets/");
            const isCompanyLogo = /\/image2\.jpeg$/i.test(imageSource);
            const cleanCaption = isCompanyLogo ? "" : formatReportText(caption);
            const imageAlt = isCompanyLogo ? "Logo resmi One Step Solution Bali" : cleanCaption || "Ilustrasi laporan praktik kerja lapangan";
            html += `<figure class="content-image"><img src="${escapeHtml(imageSource)}" alt="${escapeHtml(imageAlt)}" loading="lazy">${cleanCaption ? `<figcaption>${escapeHtml(cleanCaption)}</figcaption>` : ""}</figure>`;
            continue;
        }

        const text = block.text.trim();
        if (chapterIndex === 1 && isMonthHeading(text)) {
            closeList();
            const group = renderActivityGroup(chapter.blocks, index);
            html += group.html;
            index = group.nextIndex - 1;
            continue;
        }
        if (block.text.startsWith("__HEADING__")) {
            closeList();
            html += `<h2>${escapeHtml(text.replace("__HEADING__", ""))}</h2>`;
            continue;
        }
        const level = headingLevel(text, chapterIndex);
        if (level) {
            closeList();
            const normalizedHeading = formatReportText(text);
            html += `<h${level} class="inline-heading">${escapeHtml(normalizedHeading)}</h${level}>`;
            listMode = chapterIndex === 1 && /^Rencana Kegiatan$/i.test(normalizedHeading);
            continue;
        }

        if (listMode || isListItem(text)) {
            if (!listOpen) {
                html += '<ul class="content-list">';
                listOpen = true;
            }
            const itemText = listMode ? `• ${text}` : text;
            html += renderParagraph(itemText, chapterIndex);
            continue;
        }
        closeList();
        if (/^Gambar\s/i.test(text) && index > 0 && chapter.blocks[index - 1].type === "image") continue;
        html += renderParagraph(text, chapterIndex);
    }
    closeList();
    return html;
}

function getChapterSections(chapterIndex) {
    if (state.sectionCache.has(chapterIndex)) return state.sectionCache.get(chapterIndex);
    const template = document.createElement("template");
    template.innerHTML = renderContent(state.chapters[chapterIndex]);
    const sections = [];
    let current = null;
    let wordCount = 0;

    for (const node of [...template.content.children]) {
        const heading = /^H[2-4]$/.test(node.tagName);
        const isActivity = node.classList.contains("activity-group");
        const isMainHeading = heading && ["H2", "H3"].includes(node.tagName);
        const needsContinuation = heading && node.tagName === "H4" && wordCount >= 170;

        if (isMainHeading || needsContinuation || isActivity) {
            if (isActivity && current && !current.hasBody) {
                current.html += node.outerHTML;
                current.text += ` ${node.textContent.trim()}`;
                current.hasBody = true;
                wordCount += node.textContent.trim().split(/\s+/).length;
                continue;
            }
            if (current && !current.hasBody && !current.hasSubheading && current.headingTag === "H2" && node.tagName === "H3") {
                current.html += node.outerHTML;
                current.text += ` ${node.textContent.trim()}`;
                current.hasSubheading = true;
                wordCount += node.textContent.trim().split(/\s+/).length;
                continue;
            }
            if (current) sections.push(current);
            const sectionHeading = isActivity ? node.querySelector("h3") : node;
            const normalizedHeading = sectionHeading.outerHTML.replace(/^<h[34]\b/i, "<h2").replace(/<\/h[34]>$/i, "</h2>");
            const sectionHtml = isActivity
                ? node.outerHTML.replace(sectionHeading.outerHTML, normalizedHeading)
                : normalizedHeading;
            current = {
                title: sectionHeading.textContent.trim(),
                html: sectionHtml,
                text: node.textContent.trim(),
                headingTag: isActivity ? "H2" : node.tagName,
                hasBody: isActivity,
                hasSubheading: false,
            };
            wordCount = node.textContent.trim().split(/\s+/).length;
            continue;
        }

        if (!current) {
            current = { title: "Ringkasan topik", html: "", text: "" };
            wordCount = 0;
        }
        current.html += node.outerHTML;
        current.text += ` ${node.textContent.trim()}`;
        wordCount += node.textContent.trim().split(/\s+/).filter(Boolean).length;
        if (!heading && node.textContent.trim()) current.hasBody = true;
    }

    if (current) sections.push(current);
    const result = sections.filter((section) => section.html.trim());
    state.sectionCache.set(chapterIndex, result);
    return result;
}

function renderGallery(index) {
    state.galleryIndex = (index + gallerySlides.length) % gallerySlides.length;
    const slide = gallerySlides[state.galleryIndex];
    const image = document.querySelector("#gallery-image");
    const frame = document.querySelector("#gallery-slide");
    frame.classList.remove("is-active");
    image.src = slide.src;
    image.alt = slide.alt;
    image.width = slide.width;
    image.height = slide.height;
    image.style.objectPosition = slide.objectPosition || "center";
    document.querySelector("#gallery-index").textContent = `${String(state.galleryIndex + 1).padStart(2, "0")} / ${String(gallerySlides.length).padStart(2, "0")}`;
    document.querySelector("#gallery-name").textContent = slide.title;
    document.querySelector("#gallery-description").textContent = slide.description;
    document.querySelector("#gallery-dots").querySelectorAll("button").forEach((button, dotIndex) => {
        const active = dotIndex === state.galleryIndex;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-current", String(active));
    });
    requestAnimationFrame(() => frame.classList.add("is-active"));
}

function initializeGallery() {
    const dots = document.querySelector("#gallery-dots");
    dots.innerHTML = gallerySlides.map((slide, index) => `
      <button class="gallery-dot${index === state.galleryIndex ? " is-active" : ""}" type="button" data-gallery-slide="${index}" aria-label="Tampilkan ${escapeHtml(slide.title)}" aria-current="${String(index === state.galleryIndex)}"></button>
    `).join("");
    dots.querySelectorAll("[data-gallery-slide]").forEach((button) => {
        button.addEventListener("click", () => renderGallery(Number(button.dataset.gallerySlide)));
    });
    document.querySelector("#gallery-prev").addEventListener("click", () => renderGallery(state.galleryIndex - 1));
    document.querySelector("#gallery-next").addEventListener("click", () => renderGallery(state.galleryIndex + 1));
    const frame = document.querySelector("#gallery-frame");
    let pointerStart = null;
    frame.addEventListener("pointerdown", (event) => {
        pointerStart = { x: event.clientX, y: event.clientY };
    });
    frame.addEventListener("pointerup", (event) => {
        if (!pointerStart) return;
        const deltaX = event.clientX - pointerStart.x;
        const deltaY = event.clientY - pointerStart.y;
        pointerStart = null;
        if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY)) return;
        renderGallery(state.galleryIndex + (deltaX < 0 ? 1 : -1));
    });
    frame.addEventListener("pointercancel", () => { pointerStart = null; });
}

function topicIcon(chapter) {
    if (/Tinjauan Umum/i.test(chapter.title)) return "globe";
    if (/Pelaksanaan/i.test(chapter.title)) return "code";
    return "layers";
}

function renderCompanyOverview() {
    const company = state.chapters[0];
    const history = company.blocks.find((block) => {
        return block.type === "text" && !headingLevel(block.text, 0);
    });
    const facts = [
        { value: "23+", label: "negara dalam jaringan kemitraan" },
        { value: "314", label: "kampus tujuan studi" },
        { value: "1.411", label: "pilihan jurusan" },
    ];

    document.querySelector("#company-overview-content").innerHTML = `
      <div class="company-summary">
        <p>${escapeHtml(formatReportText(history?.text || ""))}</p>
        <div class="company-facts" aria-label="Jangkauan One Step Solution Bali">
          ${facts.map((fact) => `
            <div class="company-fact">
              <strong>${fact.value}</strong>
              <span>${escapeHtml(fact.label)}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
}

function renderExperienceDetail(index) {
    const item = experienceItems[index];
    document.querySelector("#experience-detail").innerHTML = `
      <span class="detail-category">${escapeHtml(item.category)}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.description)}</p>
      <span class="detail-mark" aria-hidden="true">${iconMarkup(item.icon)}</span>
    `;
}

function renderExperienceGrid() {
    const grid = document.querySelector("#experience-grid");
    grid.innerHTML = experienceItems.map((item, index) => `
      <button class="experience-card reveal${index === 0 ? " is-selected" : ""}" type="button" data-experience="${index}" aria-pressed="${String(index === 0)}">
        <span class="experience-card-top">
          <span class="experience-icon">${iconMarkup(item.icon)}</span>
          <span class="experience-category">${escapeHtml(item.category)}</span>
        </span>
        <strong>${escapeHtml(item.title)}</strong>
        ${item.attendance ? `<span class="experience-metric"><span class="count-prefix">~</span><span class="count-value" data-count-up="${item.attendance}">0</span><span>Peserta</span></span>` : ""}
        <span class="experience-card-action">Lihat detail <span aria-hidden="true">↗</span></span>
      </button>
    `).join("");
    renderExperienceDetail(0);
    grid.querySelectorAll("[data-experience]").forEach((button) => {
        button.addEventListener("click", () => {
            const selectedIndex = Number(button.dataset.experience);
            grid.querySelectorAll("[data-experience]").forEach((card, index) => {
                const selected = index === selectedIndex;
                card.classList.toggle("is-selected", selected);
                card.setAttribute("aria-pressed", String(selected));
            });
            renderExperienceDetail(selectedIndex);
            observeReveals();
        });
    });
}

function observeReveals() {
    const targets = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) {
        targets.forEach((target) => target.classList.add("is-visible"));
        return;
    }
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    targets.forEach((target, index) => {
        target.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
        revealObserver.observe(target);
    });
}

function initializeCountUp() {
    const counters = document.querySelectorAll("[data-count-up]:not([data-counted])");
    const showFinalCount = (counter) => {
        counter.textContent = new Intl.NumberFormat("id-ID").format(Number(counter.dataset.countUp));
        counter.dataset.counted = "true";
    };
    if (!("IntersectionObserver" in window)) {
        counters.forEach(showFinalCount);
        return;
    }
    const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const counter = entry.target;
            const target = Number(counter.dataset.countUp);
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                showFinalCount(counter);
                observer.unobserve(counter);
                return;
            }
            const start = performance.now();
            const duration = 1100;
            const animate = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - (1 - progress) ** 3;
                counter.textContent = new Intl.NumberFormat("id-ID").format(Math.round(target * eased));
                if (progress < 1) requestAnimationFrame(animate);
            };
            counter.dataset.counted = "true";
            requestAnimationFrame(animate);
            observer.unobserve(counter);
        });
    }, { threshold: 0.6 });
    counters.forEach((counter) => countObserver.observe(counter));
}

function initializeScrollProgress() {
    const progress = document.querySelector("#scroll-progress-fill");
    let ticking = false;
    const update = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        progress.style.transform = `scaleX(${Math.min(percentage, 100) / 100})`;
        ticking = false;
    };
    window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }, { passive: true });
    update();
}

function renderChapter() {
    const chapter = state.chapters[state.activeChapter];
    if (!chapter) return;
    const sections = getChapterSections(state.activeChapter);
    const section = sections[state.activeSection];
    if (!section) return;
    renderNavigation();
    const progress = ((state.activeChapter + (state.activeSection + 1) / sections.length) / state.chapters.length) * 100;
    elements.progress.style.width = `${progress}%`;
    const previous = state.activeChapter > 0 ? state.activeChapter - 1 : null;
    const next = state.activeChapter < state.chapters.length - 1 ? state.activeChapter + 1 : null;
    const previousSection = state.activeSection - 1;
    const nextSection = state.activeSection + 1;
    const isFinalSection = nextSection >= sections.length;
    elements.article.innerHTML = `
    <header class="chapter-hero">
      <span class="chapter-hero-glyph" aria-hidden="true">${iconMarkup(topicIcon(chapter))}</span>
      <p class="chapter-hero-kicker">${escapeHtml(chapter.subtitle)} <span aria-hidden="true">/</span> LAPORAN PKL</p>
      <h1 id="chapter-title" tabindex="-1">${escapeHtml(chapter.title)}</h1>
      <div class="chapter-hero-meta"><span>One Step Solution Bali</span><span aria-hidden="true">·</span><span>Praktik Kerja Lapangan</span></div>
    </header>
    <div class="chapter-toolbar">
      <div class="chapter-breadcrumb"><span>${escapeHtml(chapter.subtitle)}</span> <span aria-hidden="true">/</span> <strong>${escapeHtml(section.title)}</strong></div>
      <div class="text-controls" aria-label="Ukuran teks">
        <button type="button" data-font-step="-1" aria-label="Perkecil ukuran teks" title="Perkecil teks">A−</button>
        <button type="button" data-font-step="1" aria-label="Perbesar ukuran teks" title="Perbesar teks">A+</button>
      </div>
    </div>
    <div class="section-progress-copy"><span>PROGRES TOPIK</span><span>${escapeHtml(section.title)}</span></div>
    <div class="section-progress-track" role="progressbar" aria-label="Kemajuan topik" aria-valuemin="1" aria-valuemax="${sections.length}" aria-valuenow="${state.activeSection + 1}"><span style="width:${((state.activeSection + 1) / sections.length) * 100}%"></span></div>
    <section class="chapter-section" aria-label="${escapeHtml(section.title)}">
      <div class="chapter-content" style="--body-size:${state.fontSize}px">${section.html}</div>
    </section>
    <nav class="section-pagination" aria-label="Navigasi bagian">
      <button class="section-previous" type="button" data-section="${previousSection}" ${previousSection < 0 ? "disabled" : ""}>
        <span class="pagination-label"><span aria-hidden="true">←</span> BAGIAN SEBELUMNYA</span>
        <span class="section-target">${previousSection < 0 ? "Awal topik" : escapeHtml(sections[previousSection].title)}</span>
      </button>
      <button class="section-next" type="button" data-section="${nextSection}" ${isFinalSection && next === null ? "disabled" : ""}>
        <span class="pagination-label">${isFinalSection ? "LANJUT KE TOPIK BERIKUTNYA" : "LANJUT MEMBACA"} <span aria-hidden="true">→</span></span>
        <span class="section-target">${isFinalSection ? (next === null ? "Akhir laporan" : escapeHtml(state.chapters[next].title)) : escapeHtml(sections[nextSection].title)}</span>
      </button>
    </nav>
    ${isFinalSection ? `<div class="chapter-endnote"><span aria-hidden="true">✳</span><span>${next === null ? "Anda telah sampai di akhir laporan." : `Topik ini selesai. Lanjutkan ke ${escapeHtml(state.chapters[next].title)} untuk meneruskan bacaan.`}</span></div>` : ""}
    ${isFinalSection ? `<nav class="chapter-pagination" aria-label="Navigasi antar topik">
      <button class="pagination-button" type="button" data-page="${previous ?? ""}" ${previous === null ? "disabled" : ""}>
        <span class="pagination-label"><span class="pagination-arrow" aria-hidden="true">←</span> SEBELUMNYA</span>
        <span class="pagination-title">${previous === null ? "Topik sebelumnya" : escapeHtml(state.chapters[previous].title)}</span>
      </button>
      <button class="pagination-button next" type="button" data-page="${next ?? ""}" ${next === null ? "disabled" : ""}>
        <span class="pagination-label">BERIKUTNYA <span class="pagination-arrow" aria-hidden="true">→</span></span>
        <span class="pagination-title">${next === null ? "Akhir laporan" : escapeHtml(state.chapters[next].title)}</span>
      </button>
    </nav>` : ""}
  `;
    elements.article.querySelectorAll("[data-section]").forEach((button) => {
        if (button.disabled) return;
        button.addEventListener("click", () => {
            const target = Number(button.dataset.section);
            if (target < sections.length) setActiveSection(target);
            else if (next !== null) setActiveChapter(next);
        });
    });
    elements.article.querySelectorAll("[data-page]").forEach((button) => {
        if (!button.disabled) button.addEventListener("click", () => setActiveChapter(Number(button.dataset.page)));
    });
    elements.article.querySelectorAll("[data-font-step]").forEach((button) => {
        button.addEventListener("click", () => {
            state.fontSize = Math.min(20, Math.max(16, state.fontSize + Number(button.dataset.fontStep)));
            localStorage.setItem("reader-font-size", state.fontSize);
            renderChapter();
        });
    });
}

function renderPreview() {
    document.querySelector("#preview-grid").innerHTML = state.chapters.map((chapter, index) => `
    <button class="preview-card" type="button" data-preview="${index}">
      <span class="preview-number">${escapeHtml(chapter.subtitle)}</span>
      <h3>${escapeHtml(chapter.title)}</h3>
      <p>${escapeHtml(chapter.teaser)}</p>
      <span class="preview-arrow" aria-hidden="true">↗</span>
    </button>
  `).join("");
    document.querySelectorAll("[data-preview]").forEach((button) => {
        button.addEventListener("click", () => setActiveChapter(Number(button.dataset.preview)));
    });
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function searchReport(query) {
    const term = query.trim().toLocaleLowerCase("id");
    if (term.length < 2) {
        elements.searchResults.innerHTML = "";
        elements.searchHint.textContent = "Ketik setidaknya dua karakter untuk mulai mencari.";
        return;
    }
    const results = [];
    state.chapters.forEach((chapter, chapterIndex) => {
        chapter.blocks.forEach((block, blockIndex) => {
            if (block.type !== "text" || !block.text.toLocaleLowerCase("id").includes(term)) return;
            let sectionTitle = chapter.subtitle;
            for (let previous = 0; previous <= blockIndex; previous += 1) {
                const candidate = chapter.blocks[previous];
                if (candidate.type === "text" && headingLevel(candidate.text, chapterIndex)) sectionTitle = formatReportText(candidate.text);
            }
            const searchText = formatReportText(block.text.replace(/^[•·▪●■\uF0B7]\s*/, "")).toLocaleLowerCase("id");
            const sectionIndex = getChapterSections(chapterIndex).findIndex((section) => section.text.toLocaleLowerCase("id").includes(searchText));
            results.push({ chapter, chapterIndex, blockIndex, sectionTitle, sectionIndex: Math.max(sectionIndex, 0), text: block.text });
        });
    });
    elements.searchHint.textContent = results.length ? `${results.length} hasil ditemukan dalam laporan.` : "Belum ada hasil. Coba kata kunci yang berbeda.";
    elements.searchResults.innerHTML = results.slice(0, 24).map((result, index) => {
        const excerpt = result.text.length > 230 ? `${result.text.slice(0, 230)}…` : result.text;
        const highlighted = escapeHtml(excerpt).replace(new RegExp(`(${escapeRegex(query.trim())})`, "gi"), "<mark>$1</mark>");
        return `<button class="search-result" type="button" data-result="${index}"><span class="result-meta">${escapeHtml(result.chapter.subtitle)}</span><span class="result-title">${escapeHtml(result.sectionTitle)}</span><span class="result-excerpt">${highlighted}</span></button>`;
    }).join("");
    elements.searchResults.querySelectorAll("[data-result]").forEach((button, index) => {
        button.addEventListener("click", () => {
            const result = results[index];
            closeSearch();
            setActiveChapter(result.chapterIndex, { sectionIndex: result.sectionIndex });
            requestAnimationFrame(() => {
                const paragraphs = [...elements.article.querySelectorAll(".chapter-content p, .chapter-content h2, .chapter-content h3, .chapter-content h4")];
                const match = paragraphs.find((paragraph) => paragraph.textContent.toLocaleLowerCase("id").includes(term));
                if (match) {
                    match.scrollIntoView({ behavior: "smooth", block: "center" });
                    match.classList.add("search-match");
                    window.setTimeout(() => match.classList.remove("search-match"), 1800);
                }
            });
        });
    });
}

function openSearch() {
    state.searchReturnFocus = document.activeElement;
    elements.overlay.classList.remove("is-hidden");
    elements.searchInput.value = "";
    elements.searchResults.innerHTML = "";
    elements.searchHint.textContent = "Cari kata atau topik dalam seluruh bab.";
    elements.searchInput.focus();
}

function closeSearch() {
    elements.overlay.classList.add("is-hidden");
    state.searchReturnFocus?.focus?.();
}

async function initialize() {
    const response = await fetch("./content/report.json");
    if (!response.ok) throw new Error(`Laporan gagal dimuat (${response.status}).`);
    const report = await response.json();
    state.chapters = report.chapters
        .filter((chapter) => chapter.title !== "Pendahuluan")
        .map((chapter) => ({ ...chapter, icon: topicIcon(chapter) }));
    renderCompanyOverview();
    renderExperienceGrid();
    renderPreview();
    initializeGallery();
    observeReveals();
    initializeCountUp();
    initializeScrollProgress();
    const chapterHash = window.location.hash.match(/^#topik-(\d+)(?:-sub-(\d+))?$/);
    if (chapterHash) setActiveChapter(Number(chapterHash[1]) - 1, { sectionIndex: Math.max(Number(chapterHash[2] || 1) - 1, 0), keepScroll: true });

    document.querySelector("#start-reading").addEventListener("click", () => {
        document.querySelector("#company-overview").scrollIntoView({ behavior: "smooth" });
    });
    document.querySelector("#read-company-overview").addEventListener("click", () => setActiveChapter(0));
    document.querySelector("#explore-chapters").addEventListener("click", () => document.querySelector("#chapter-preview").scrollIntoView({ behavior: "smooth" }));
    document.querySelector("#back-home").addEventListener("click", showHome);
    document.querySelectorAll('a[href="#beranda"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showHome();
        });
    });
    document.querySelector("#search-toggle").addEventListener("click", openSearch);
    document.querySelector("#search-close").addEventListener("click", closeSearch);
    document.querySelector("#search-input").addEventListener("input", (event) => searchReport(event.target.value));
    elements.overlay.addEventListener("click", (event) => {
        if (event.target === elements.overlay) closeSearch();
    });
    document.querySelector("#theme-toggle").addEventListener("click", (event) => {
        document.body.classList.toggle("dark-mode");
        const dark = document.body.classList.contains("dark-mode");
        localStorage.setItem("reader-theme", dark ? "dark" : "light");
        event.currentTarget.setAttribute("aria-label", dark ? "Aktifkan tema terang" : "Aktifkan tema gelap");
    });
    elements.mobileToggle.addEventListener("click", () => {
        const open = elements.mobileSidebar.classList.toggle("is-open");
        elements.mobileToggle.setAttribute("aria-expanded", String(open));
    });
    window.addEventListener("hashchange", () => {
        const route = window.location.hash.match(/^#topik-(\d+)(?:-sub-(\d+))?$/);
        if (route) setActiveChapter(Number(route[1]) - 1, { sectionIndex: Math.max(Number(route[2] || 1) - 1, 0) });
        else if (window.location.hash === "#beranda") showHome();
    });
    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !elements.overlay.classList.contains("is-hidden")) closeSearch();
        if (!elements.overlay.classList.contains("is-hidden") || elements.reader.classList.contains("is-hidden")) return;
        if (event.target instanceof HTMLInputElement || event.target.isContentEditable) return;
        const sections = getChapterSections(state.activeChapter);
        if (event.key === "ArrowRight") {
            if (state.activeSection < sections.length - 1) setActiveSection(state.activeSection + 1);
            else if (state.activeChapter < state.chapters.length - 1) setActiveChapter(state.activeChapter + 1);
        }
        if (event.key === "ArrowLeft") {
            if (state.activeSection > 0) setActiveSection(state.activeSection - 1);
            else if (state.activeChapter > 0) setActiveChapter(state.activeChapter - 1);
        }
    });
    const savedTheme = localStorage.getItem("reader-theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        document.querySelector("#theme-toggle").setAttribute("aria-label", "Aktifkan tema terang");
    }
    document.addEventListener("click", (event) => {
        const chapterButton = event.target.closest("[data-chapter]");
        if (chapterButton) localStorage.setItem("last-topic-v2", chapterButton.dataset.chapter);
        const pageButton = event.target.closest("[data-page]:not(:disabled)");
        if (pageButton) localStorage.setItem("last-topic-v2", pageButton.dataset.page);
        const previewButton = event.target.closest("[data-preview]");
        if (previewButton) localStorage.setItem("last-topic-v2", previewButton.dataset.preview);
    });
}

initialize().catch((error) => {
    console.error(error);
    document.querySelector("#main-content").innerHTML = `<section class="load-error"><h1>Laporan belum dapat dibuka.</h1><p>${escapeHtml(error.message)} Pastikan situs dijalankan melalui server lokal, lalu muat ulang halaman.</p></section>`;
});
