// ============================================================
// DATA DUMMY AWAL (Untuk tes langsung di browser tanpa backend)
// ============================================================
const DUMMY_PORTFOLIOS = [
  {
    id: "dummy-1",
    title: "Analisis Struktur Query & Normalisasi Data Nilai Siswa",
    category: "Backend / Data Analis",
    summary: "Eksperimen menyusun relasi tabel PostgreSQL dan query agregasi untuk membaca tren nilai belajar secara efisien.",
    content:
      "Pada eksperimen backend ini, saya mempelajari cara memecah data mentah ke dalam tabel relasional agar tidak terjadi duplikasi.\n\n" +
      "Langkah utama yang dicatat:\n" +
      "1. Memisahkan entitas siswa, materi, dan log latihan.\n" +
      "2. Menggunakan JOIN dan GROUP BY untuk menghitung rata-rata progres.\n" +
      "3. Meninjau rencana eksekusi query agar pembacaan data tetap cepat saat baris bertambah.",
    image_url: "",
    created_at: "2026-12-10T08:00:00Z",
  },
  {
    id: "dummy-2",
    title: "Bedah Ritme & Layering Musik Instrumental Game RPG",
    category: "Musik Instrumental & Game",
    summary: "Dokumentasi proyek lagu instrumental yang terinspirasi dari perubahan tempo dan melodi latar pada game petualangan.",
    content:
      "Musik instrumental dalam game memiliki pola yang menarik karena harus menjaga fokus pemain tanpa terasa monoton.\n\n" +
      "Catatan proyek lagu kali ini:\n" +
      "- Memetakan tempo dasar (110 BPM) untuk menjaga ritme tetap stabil.\n" +
      "- Memisahkan lapisan melodi utama, bassline, dan perkusi ringan.\n" +
      "- Mencoba transisi akor minor ke mayor saat masuk ke bagian klimaks.",
    image_url: "",
    created_at: "2026-12-11T10:30:00Z",
  },
  {
    id: "dummy-3",
    title: "Catatan Belajar RPL: Memahami Async/Await dan Penanganan Error",
    category: "Catatan Belajar",
    summary: "Rangkuman materi di luar jam sekolah mengenai alur eksekusi asynchronous di JavaScript dan cara menghindari error null DOM.",
    content:
      "Salah satu kegagalan yang sering terjadi saat belajar JavaScript adalah menganggap operasi pengambilan data berjalan secara sinkron.\n\n" +
      "Poin penting yang saya catat:\n" +
      "- Gunakan async/await bersama try/catch agar alur kode mudah dibaca seperti langkah berurutan.\n" +
      "- Selalu periksa keberadaan elemen DOM sebelum memasang event listener jika satu file JS dipakai di beberapa halaman HTML.\n" +
      "- Pelajaran terbaik dimulai dari error yang muncul saat mencoba, lalu memahami penyebabnya.",
    image_url: "",
    created_at: "2026-12-12T14:15:00Z",
  },
];

const PLACEHOLDER_IMAGE = "https://placehold.co/600x400";
const DUMMY_STORAGE_KEY = "noir_dummy_portfolios";
const DUMMY_AUTH_KEY = "noir_dummy_admin_session";

// ============================================================
// TODO: INTEGRASI SUPABASE
// Ganti placeholder di bawah dengan kredensial proyek Supabase Anda.
// ============================================================
const SUPABASE_URL = "https://fngrgawklavuaxkafguo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_6pXMFwEruvWGJ7be1UXaCg_SlKU7QTG";

const isSupabaseConfigured =
  SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
  SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY" &&
  typeof window !== "undefined" &&
  Boolean(window.supabase);

const supabaseClient = isSupabaseConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ============================================================
// HELPER STORAGE DUMMY & KEAMANAN URL/DOM
// ============================================================
function getDummyPortfolios() {
  try {
    const raw = localStorage.getItem(DUMMY_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DUMMY_STORAGE_KEY, JSON.stringify(DUMMY_PORTFOLIOS));
      return [...DUMMY_PORTFOLIOS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DUMMY_PORTFOLIOS];
  } catch (err) {
    return [...DUMMY_PORTFOLIOS];
  }
}

function saveDummyPortfolios(items) {
  try {
    localStorage.setItem(DUMMY_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.warn("Gagal menyimpan data dummy ke localStorage:", err);
  }
}

function getSafeImageUrl(url) {
  if (!url || typeof url !== "string") return PLACEHOLDER_IMAGE;
  const trimmed = url.trim();
  if (!trimmed) return PLACEHOLDER_IMAGE;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch (err) {
    return PLACEHOLDER_IMAGE;
  }
  return PLACEHOLDER_IMAGE;
}

function applyImageWithFallback(imgElement, rawUrl, altText) {
  const safeUrl = getSafeImageUrl(rawUrl);
  imgElement.alt = altText || "Gambar sampul konten";
  imgElement.classList.toggle("is-placeholder", safeUrl === PLACEHOLDER_IMAGE);
  imgElement.src = safeUrl;
  imgElement.onerror = function () {
    imgElement.onerror = null;
    imgElement.classList.add("is-placeholder");
    imgElement.src = PLACEHOLDER_IMAGE;
  };
}

// ============================================================
// FUNGSI ASYNC DATA & AUTH (SIAP INTEGRASI SUPABASE)
// ============================================================

/**
 * Mengambil seluruh daftar konten portofolio.
 */
async function fetchPortfolios() {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  }

  // Fallback Mode Dummy
  const items = getDummyPortfolios();
  return [...items].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

/**
 * Menambahkan satu konten baru ke database.
 */
async function createPortfolio(payload) {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from("portfolios")
      .insert([
        {
          title: payload.title,
          category: payload.category,
          image_url: payload.image_url || "",
          summary: payload.summary,
          content: payload.content,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Fallback Mode Dummy
  const items = getDummyPortfolios();
  const newItem = {
    id: "dummy-" + Date.now(),
    title: payload.title,
    category: payload.category,
    image_url: payload.image_url || "",
    summary: payload.summary,
    content: payload.content,
    created_at: new Date().toISOString(),
  };
  items.unshift(newItem);
  saveDummyPortfolios(items);
  return newItem;
}

/**
 * Menghapus konten berdasarkan ID.
 */
async function deletePortfolio(id) {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { error } = await supabaseClient.from("portfolios").delete().eq("id", id);
    if (error) throw error;
    return;
  }

  // Fallback Mode Dummy
  const items = getDummyPortfolios().filter((item) => item.id !== id);
  saveDummyPortfolios(items);
}

/**
 * Mengecek status sesi login admin saat ini.
 */
async function checkAuthSession() {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    return Boolean(data && data.session);
  }

  // Fallback Simulasi Login Dummy
  try {
    return localStorage.getItem(DUMMY_AUTH_KEY) === "authenticated";
  } catch (err) {
    return false;
  }
}

/**
 * Melakukan proses login admin menggunakan email & password.
 */
async function loginAdmin(email, password) {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.session;
  }

  // Fallback Simulasi Login Dummy (menerima email & password non-kosong)
  if (!email.trim() || !password.trim()) {
    throw new Error("Email dan password wajib diisi.");
  }
  localStorage.setItem(DUMMY_AUTH_KEY, "authenticated");
  return { user: { email } };
}

/**
 * Melakukan proses logout admin.
 */
async function logoutAdmin() {
  // TODO: INTEGRASI SUPABASE
  if (supabaseClient) {
    const { error } = await supabaseClient.auth.signOut();
    if (error) throw error;
    return;
  }

  // Fallback Simulasi Logout Dummy
  localStorage.removeItem(DUMMY_AUTH_KEY);
}

// ============================================================
// LOGIKA HALAMAN PUBLIK (index.html)
// ============================================================
function openDetailModal(item) {
  const modal = document.getElementById("detail-modal");
  const modalImage = document.getElementById("modal-image");
  const modalCategory = document.getElementById("modal-category");
  const modalTitle = document.getElementById("modal-title");
  const modalContent = document.getElementById("modal-content");

  if (!modal || !modalImage || !modalCategory || !modalTitle || !modalContent) return;

  applyImageWithFallback(modalImage, item.image_url, item.title);
  modalCategory.textContent = item.category;
  modalTitle.textContent = item.title;
  modalContent.textContent = item.content;

  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeDetailModal() {
  const modal = document.getElementById("detail-modal");
  if (!modal) return;
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

function renderPortfolioGrid(items) {
  const grid = document.getElementById("portfolio-grid");
  const emptyState = document.getElementById("portfolio-empty-state");
  if (!grid || !emptyState) return;

  grid.innerHTML = "";

  if (!items.length) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "bento-card portfolio-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Buka detail ${item.title}`);

    const mediaWrap = document.createElement("div");
    mediaWrap.className = "card-media-wrap";

    const img = document.createElement("img");
    img.className = "card-image";
    applyImageWithFallback(img, item.image_url, item.title);
    mediaWrap.appendChild(img);

    const body = document.createElement("div");
    body.className = "card-body";

    const tag = document.createElement("span");
    tag.className = "card-tag";
    tag.textContent = item.category;

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = item.title;

    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = item.summary;

    const footerRow = document.createElement("div");
    footerRow.className = "card-footer-row";

    const readMoreLabel = document.createElement("span");
    readMoreLabel.textContent = "Baca Dokumentasi";

    const arrowIcon = document.createElement("span");
    arrowIcon.className = "card-arrow";
    arrowIcon.setAttribute("aria-hidden", "true");
    arrowIcon.textContent = "→";

    footerRow.appendChild(readMoreLabel);
    footerRow.appendChild(arrowIcon);

    body.appendChild(tag);
    body.appendChild(title);
    body.appendChild(summary);
    body.appendChild(footerRow);
    card.appendChild(mediaWrap);
    card.appendChild(body);

    card.addEventListener("click", () => openDetailModal(item));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDetailModal(item);
      }
    });

    grid.appendChild(card);
  });
}

async function initPublicPage() {
  const portfolioGrid = document.getElementById("portfolio-grid");
  if (!portfolioGrid) return;

  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalOverlay = document.getElementById("modal-overlay");

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeDetailModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener("click", closeDetailModal);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDetailModal();
    }
  });

  try {
    const items = await fetchPortfolios();
    renderPortfolioGrid(items);
  } catch (err) {
    console.error("Gagal memuat portofolio:", err);
  }
}

// ============================================================
// LOGIKA HALAMAN ADMIN CMS (admin.html)
// ============================================================
function setAdminView(isLoggedIn) {
  const loginSection = document.getElementById("login-section");
  const cmsDashboard = document.getElementById("cms-dashboard");

  if (!loginSection || !cmsDashboard) return;

  if (isLoggedIn) {
    loginSection.classList.add("hidden");
    cmsDashboard.classList.remove("hidden");
  } else {
    cmsDashboard.classList.add("hidden");
    loginSection.classList.remove("hidden");
  }
}

function renderAdminContentList(items) {
  const listContainer = document.getElementById("admin-content-list");
  const emptyState = document.getElementById("admin-empty-state");
  if (!listContainer || !emptyState) return;

  listContainer.innerHTML = "";

  if (!items.length) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "admin-list-item";

    const info = document.createElement("div");
    info.className = "admin-item-info";

    const tag = document.createElement("span");
    tag.className = "card-tag";
    tag.textContent = item.category;

    const title = document.createElement("h3");
    title.textContent = item.title;

    const summary = document.createElement("p");
    summary.textContent = item.summary;

    info.appendChild(tag);
    info.appendChild(title);
    info.appendChild(summary);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-danger-pill btn-sm";
    deleteBtn.textContent = "Hapus";
    deleteBtn.addEventListener("click", async () => {
      try {
        await deletePortfolio(item.id);
        await refreshAdminContentList();
      } catch (err) {
        console.error("Gagal menghapus konten:", err);
      }
    });

    row.appendChild(info);
    row.appendChild(deleteBtn);
    listContainer.appendChild(row);
  });
}

async function refreshAdminContentList() {
  try {
    const items = await fetchPortfolios();
    renderAdminContentList(items);
  } catch (err) {
    console.error("Gagal memuat daftar konten admin:", err);
  }
}

async function initAdminPage() {
  const loginSection = document.getElementById("login-section");
  const cmsDashboard = document.getElementById("cms-dashboard");
  if (!loginSection || !cmsDashboard) return;

  // Auth Guard: cek sesi terlebih dahulu saat admin.html dibuka
  try {
    const isLoggedIn = await checkAuthSession();
    setAdminView(isLoggedIn);
    if (isLoggedIn) {
      await refreshAdminContentList();
    }
  } catch (err) {
    console.error("Gagal memeriksa sesi login:", err);
    setAdminView(false);
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const emailInput = document.getElementById("login-email");
      const passwordInput = document.getElementById("login-password");
      const loginError = document.getElementById("login-error");

      if (!emailInput || !passwordInput || !loginError) return;

      loginError.classList.add("hidden");
      loginError.textContent = "";

      try {
        await loginAdmin(emailInput.value, passwordInput.value);
        loginForm.reset();
        setAdminView(true);
        await refreshAdminContentList();
      } catch (err) {
        loginError.textContent = err.message || "Login gagal. Periksa email dan password Anda.";
        loginError.classList.remove("hidden");
      }
    });
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await logoutAdmin();
        setAdminView(false);
      } catch (err) {
        console.error("Gagal logout:", err);
      }
    });
  }

  const addContentForm = document.getElementById("add-content-form");
  if (addContentForm) {
    addContentForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const titleInput = document.getElementById("content-title");
      const categoryInput = document.getElementById("content-category");
      const imageUrlInput = document.getElementById("content-image-url");
      const summaryInput = document.getElementById("content-summary");
      const bodyInput = document.getElementById("content-body");
      const formStatus = document.getElementById("form-status");

      if (!titleInput || !categoryInput || !imageUrlInput || !summaryInput || !bodyInput || !formStatus) {
        return;
      }

      formStatus.classList.add("hidden");
      formStatus.classList.remove("error-text");

      try {
        await createPortfolio({
          title: titleInput.value.trim(),
          category: categoryInput.value.trim(),
          image_url: imageUrlInput.value.trim(),
          summary: summaryInput.value.trim(),
          content: bodyInput.value.trim(),
        });

        addContentForm.reset();
        formStatus.textContent = "Konten berhasil disimpan.";
        formStatus.classList.remove("hidden");
        await refreshAdminContentList();
      } catch (err) {
        formStatus.textContent = err.message || "Gagal menyimpan konten.";
        formStatus.classList.add("error-text");
        formStatus.classList.remove("hidden");
      }
    });
  }
}

// ============================================================
// INISIALISASI SAAT DOM SIAP
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("portfolio-grid")) {
    initPublicPage();
  }
  if (document.getElementById("login-section") && document.getElementById("cms-dashboard")) {
    initAdminPage();
  }
});
