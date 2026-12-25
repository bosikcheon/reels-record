const CATEGORIES = [
  "의류", "신발", "가방", "잡화", "전자제품", "생활용품", "주방용품",
  "가구", "인테리어", "뷰티", "화장품", "식품", "건강", "스포츠", "레저",
  "출산", "육아", "반려동물", "자동차용품", "문구", "사무", "기타"
];
const LOCAL_KEY = "reels-post-records-v2";
const seed = [{
  id: "00000000-0000-4000-8000-000000000001",
  date: "2026-12-19",
  title: "9FX 겨울 바라클라바 후드 넥워머",
  product: "9FX 겨울 바라클라바 후드 넥워머",
  category: "의류",
  reelsUrl: "https://www.instagram.com/reel/DhGEJmzuUGt/",
  purchaseUrl: "https://naver.me/G7NtU1JN",
  imageUrl: "images/balaclava.jpg",
  content: "50초 릴스, 사진 장면 6개, 특징 나레이션, 네이버 쇼핑 커넥트 고지 포함. 인스타그램 cjsk1126 계정에 게시."
}];

const config = window.REELS_RECORD_CONFIG || {};
const useSupabase = Boolean(config.SUPABASE_URL && config.SUPABASE_ANON_KEY && window.supabase);
const db = useSupabase
  ? window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY)
  : null;

const PAGE_SIZE = 10;
let records = [];
let activeCategory = "";
let currentPage = 1;
let session = null;
const $ = (id) => document.getElementById(id);
const form = $("recordForm");

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
function fromRow(row) {
  return {
    id: row.id,
    date: row.posted_date,
    title: row.title,
    product: row.product,
    category: row.category || "기타",
    reelsUrl: row.reels_url || "",
    purchaseUrl: row.purchase_url || "",
    imageUrl: row.image_url || "",
    content: row.content || ""
  };
}
function toRow(record) {
  return {
    posted_date: record.date,
    title: record.title,
    product: record.product,
    category: record.category,
    reels_url: record.reelsUrl,
    purchase_url: record.purchaseUrl,
    image_url: record.imageUrl || "",
    content: record.content,
    updated_at: new Date().toISOString()
  };
}
function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (_) {}
  localStorage.setItem(LOCAL_KEY, JSON.stringify(seed));
  return [...seed];
}
function saveLocal() {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(records));
}
async function loadRecords() {
  if (!db) {
    records = loadLocal();
    $("storageNote").textContent = "미리보기 상태입니다. config.js에 Supabase 정보를 넣으면 휴대폰과 PC에서 같은 기록을 봅니다.";
    render();
    return;
  }
  $("storageNote").textContent = "기록은 Supabase에 저장되어 휴대폰과 PC에서 함께 보입니다.";
  const { data, error } = await db
    .from("reels_records")
    .select("*")
    .order("posted_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    alert(`기록을 불러오지 못했습니다: ${error.message}`);
    records = [];
  } else {
    records = data.map(fromRow);
  }
  render();
}
function canWrite() {
  return !db || Boolean(session);
}
function renderCategories() {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  records.forEach((r) => { counts[r.category] = (counts[r.category] || 0) + 1; });
  const chips = [{ name: "", label: "전체", count: records.length }]
    .concat(CATEGORIES.map((name) => ({ name, label: name, count: counts[name] || 0 })));
  $("categories").innerHTML = chips.map((chip) => `
    <button type="button" class="chip ${activeCategory === chip.name ? "active" : ""}"
      data-category="${esc(chip.name)}">${esc(chip.label)} ${chip.count}</button>
  `).join("");
}
function render() {
  const all = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  $("totalCount").textContent = all.length;
  $("monthCount").textContent = all.filter((r) => r.date.startsWith(month)).length;
  $("latestDate").textContent = all[0]?.date || "-";

  const months = [...new Set(all.map((r) => r.date.slice(0, 7)))].sort().reverse();
  const current = $("monthFilter").value;
  $("monthFilter").innerHTML = '<option value="">모든 달</option>' +
    months.map((m) => `<option value="${m}">${m}</option>`).join("");
  $("monthFilter").value = months.includes(current) ? current : "";

  renderCategories();
  const q = $("search").value.trim().toLowerCase();
  const mf = $("monthFilter").value;
  const shown = all.filter((r) =>
    (!activeCategory || r.category === activeCategory) &&
    (!mf || r.date.startsWith(mf)) &&
    (!q || `${r.title} ${r.product} ${r.category} ${r.content}`.toLowerCase().includes(q))
  );

  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;
  const pageItems = shown.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  renderPagination(shown.length, totalPages);

  $("empty").hidden = shown.length > 0;
  $("cards").innerHTML = pageItems.map((r) => `
    <article class="card">
      ${r.imageUrl ? `<img class="cover" src="${esc(r.imageUrl)}" alt="${esc(r.title)} 대표 사진" loading="lazy" onerror="this.remove()">` : ""}
      <span class="badge">${esc(r.date)}</span>
      <span class="badge category-badge">${esc(r.category)}</span>
      <h2>${esc(r.title)}</h2>
      <div class="product">${esc(r.product)}</div>
      <p class="content">${esc(r.content)}</p>
      <div class="links">
        ${r.reelsUrl ? `<a href="${esc(r.reelsUrl)}" target="_blank" rel="noopener">릴스 보기</a>` : ""}
        ${r.purchaseUrl ? `<a href="${esc(r.purchaseUrl)}" target="_blank" rel="noopener">구매 링크</a>
        <button type="button" data-copy="${esc(r.purchaseUrl)}">구매 링크 복사</button>` : ""}
        ${canWrite() ? `<button type="button" data-edit="${esc(r.id)}">고치기</button>
        <button type="button" data-delete="${esc(r.id)}">지우기</button>` : ""}
      </div>
    </article>`).join("");
}
function renderPagination(total, totalPages) {
  const nav = $("pagination");
  if (!nav) return;
  if (total === 0) { nav.innerHTML = ""; return; }
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  nav.innerHTML =
    `<button type="button" data-page="prev" ${currentPage <= 1 ? "disabled" : ""}>이전</button>` +
    pages.map((p) => p === "…"
      ? `<span class="page-info">…</span>`
      : `<button type="button" data-page="${p}" class="${p === currentPage ? "active" : ""}" aria-current="${p === currentPage ? "page" : "false"}">${p}</button>`
    ).join("") +
    `<button type="button" data-page="next" ${currentPage >= totalPages ? "disabled" : ""}>다음</button>` +
    `<span class="page-info">${currentPage} / ${totalPages} 페이지 · 전체 ${total}개</span>`;
}
function openForm(record = null) {
  if (!canWrite()) {
    alert("먼저 아래에서 로그인해 주세요.");
    $("loginEmail").focus();
    return;
  }
  form.hidden = false;
  $("recordId").value = record?.id || "";
  $("date").value = record?.date || new Date().toISOString().slice(0, 10);
  $("category").value = record?.category || activeCategory || "기타";
  $("title").value = record?.title || "";
  $("product").value = record?.product || "";
  $("reelsUrl").value = record?.reelsUrl || "";
  $("purchaseUrl").value = record?.purchaseUrl || "";
  $("imageUrl").value = record?.imageUrl || "";
  $("content").value = record?.content || "";
  $("title").focus();
}
function renderAuth() {
  if (!db) return;
  $("loginForm").hidden = false;
  const loggedIn = Boolean(session);
  $("loginEmail").hidden = loggedIn;
  $("loginPassword").hidden = loggedIn;
  $("loginForm").querySelector('button[type="submit"]').hidden = loggedIn;
  $("logoutButton").hidden = !loggedIn;
  $("loginNote").textContent = loggedIn
    ? `${session.user.email} 계정으로 로그인되어 있습니다.`
    : "기록 추가·고치기·지우기는 로그인 후 가능합니다. 조회는 로그인 없이 됩니다.";
  render();
}

$("category").innerHTML = CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("");
$("toggleForm").addEventListener("click", () => openForm());
$("cancelForm").addEventListener("click", () => { form.hidden = true; });
$("search").addEventListener("input", () => { currentPage = 1; render(); });
$("monthFilter").addEventListener("change", () => { currentPage = 1; render(); });
$("categories").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  currentPage = 1;
  render();
});
$("pagination").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-page]");
  if (!btn || btn.disabled) return;
  if (btn.dataset.page === "prev") currentPage -= 1;
  else if (btn.dataset.page === "next") currentPage += 1;
  else currentPage = Number(btn.dataset.page);
  render();
  $("cards").scrollIntoView({ behavior: "smooth", block: "start" });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const record = {
    id: $("recordId").value,
    date: $("date").value,
    category: $("category").value,
    title: $("title").value.trim(),
    product: $("product").value.trim(),
    reelsUrl: $("reelsUrl").value.trim(),
    purchaseUrl: $("purchaseUrl").value.trim(),
    imageUrl: $("imageUrl").value.trim(),
    content: $("content").value.trim()
  };
  if (db) {
    const query = record.id
      ? db.from("reels_records").update(toRow(record)).eq("id", record.id)
      : db.from("reels_records").insert(toRow(record));
    let { error } = await query;
    if (error && /image_url/.test(error.message || "")) {
      const row = toRow(record); delete row.image_url;
      const retry = record.id
        ? db.from("reels_records").update(row).eq("id", record.id)
        : db.from("reels_records").insert(row);
      ({ error } = await retry);
      if (!error) alert("기록은 저장됐지만 대표 사진 칸이 아직 없어 사진 주소는 저장되지 않았습니다. SQL을 실행해 주세요.");
    }
    if (error) { alert(`저장하지 못했습니다: ${error.message}`); return; }
    form.hidden = true;
    await loadRecords();
  } else {
    record.id = record.id || `record-${Date.now()}`;
    const index = records.findIndex((r) => r.id === record.id);
    if (index >= 0) records[index] = record; else records.push(record);
    saveLocal();
    form.hidden = true;
    render();
  }
});

$("cards").addEventListener("click", async (event) => {
  const copy = event.target.closest("[data-copy]");
  const edit = event.target.closest("[data-edit]");
  const del = event.target.closest("[data-delete]");
  if (copy) {
    await navigator.clipboard.writeText(copy.dataset.copy);
    copy.textContent = "복사됨";
  }
  if (edit) openForm(records.find((r) => r.id === edit.dataset.edit));
  if (del && confirm("이 기록을 지울까요?")) {
    if (db) {
      const { error } = await db.from("reels_records").delete().eq("id", del.dataset.delete);
      if (error) { alert(`지우지 못했습니다: ${error.message}`); return; }
      await loadRecords();
    } else {
      records = records.filter((r) => r.id !== del.dataset.delete);
      saveLocal();
      render();
    }
  }
});

$("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!db) return;
  const { error } = await db.auth.signInWithPassword({
    email: $("loginEmail").value.trim(),
    password: $("loginPassword").value
  });
  if (error) alert(`로그인하지 못했습니다: ${error.message}`);
});
$("logoutButton").addEventListener("click", async () => {
  if (db) await db.auth.signOut();
});

(async () => {
  if (db) {
    const { data } = await db.auth.getSession();
    session = data.session;
    db.auth.onAuthStateChange((_event, nextSession) => {
      session = nextSession;
      renderAuth();
    });
    renderAuth();
  }
  await loadRecords();
})();
