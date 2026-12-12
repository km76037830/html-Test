/* =========================================================
 * 사이트 공통 설정
 * - 사이트 이름, 섹션 메뉴는 전부 여기서 바꿉니다.
 * - 각 페이지의 <body data-section="..."> 값으로 어느 섹션인지 구분합니다.
 *   (home | clan | tips | patch)
 * ========================================================= */
const SITE = {
  name: "폭풍",
  suffix: "아카이브",
  footer: "정보 공유용 비공식 팬 사이트",
};

// href 는 사이트 최상위 폴더 기준 경로입니다.
const SECTIONS = [
  { id: "home", href: "index.html", label: "홈" },
  {
    id: "clan",
    href: "clan/index.html",
    label: "폭풍 클랜",
    sub: [
      { href: "clan/index.html", label: "클랜 홈" },
      { href: "clan/notice.html", label: "공지" },
      { href: "clan/schedule.html", label: "일정" },
      { href: "clan/guide.html", label: "가이드" },
      { href: "clan/rules.html", label: "규칙" },
    ],
  },
  { id: "tips", href: "tips/index.html", label: "팁과 노하우" },
  { id: "patch", href: "patch/index.html", label: "패치노트 요약" },
];

/* ---------- 최상위 경로 계산 (하위 폴더 페이지에서도 링크가 맞도록) ---------- */
const ROOT = (document.currentScript && document.currentScript.src || "").replace(/assets\/js\/main\.js(\?.*)?$/, "");
const url = (href) => ROOT + href;

function currentPath() {
  let p = location.pathname;
  if (p.endsWith("/")) p += "index.html";
  return p;
}
const isCurrent = (href) => currentPath().endsWith("/" + href) || new URL(url(href)).pathname === currentPath();

/* ---------- 상단 메뉴 / 섹션 하위 메뉴 / 푸터 자동 삽입 ---------- */
function renderLayout() {
  const sectionId = document.body.dataset.section || "home";
  const section = SECTIONS.find((s) => s.id === sectionId);

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container">
      <a class="brand" href="${url("index.html")}"><span>${SITE.name}</span> ${SITE.suffix}</a>
      <button class="nav-toggle" aria-label="메뉴 열기">☰</button>
      <nav class="nav">
        ${SECTIONS.map(
          (s) => `<a href="${url(s.href)}" class="${s.id === sectionId ? "active" : ""}">${s.label}</a>`
        ).join("")}
      </nav>
    </div>`;
  header.querySelector(".nav-toggle").addEventListener("click", () => {
    header.querySelector(".nav").classList.toggle("open");
  });

  const blocks = [header];
  if (section && section.sub) {
    const sub = document.createElement("div");
    sub.className = "subnav";
    sub.innerHTML = `<div class="container">${section.sub
      .map((s) => `<a href="${url(s.href)}" class="${isCurrent(s.href) ? "active" : ""}">${s.label}</a>`)
      .join("")}</div>`;
    blocks.push(sub);
  }
  document.body.prepend(...blocks);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `<div class="container">© ${new Date().getFullYear()} ${SITE.name} ${SITE.suffix} · ${SITE.footer}</div>`;
  document.body.append(footer);

  const base = `${SITE.name} ${SITE.suffix}`;
  document.title = document.title ? `${document.title} | ${base}` : base;
}

/* ---------- 공통 도구 ---------- */
function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}
const byDateDesc = (a, b) => String(b.date).localeCompare(String(a.date));
const emptyMsg = (text) => `<p class="lead">${text}</p>`;

/* ---------- 클랜 공지 (data/notices.js → NOTICES) ---------- */
function renderNotices(el, { limit, showBody = true } = {}) {
  if (!el) return;
  let list = [...(window.NOTICES || [])].sort(
    (a, b) => (b.pinned === true) - (a.pinned === true) || byDateDesc(a, b)
  );
  if (limit) list = list.slice(0, limit);
  if (!list.length) return (el.innerHTML = emptyMsg("아직 공지가 없습니다."));
  el.innerHTML = list
    .map(
      (n) => `
      <article class="notice ${n.pinned ? "pinned" : ""}">
        <div class="notice-head">
          ${n.pinned ? `<span class="tag 공지">📌 고정</span>` : ""}
          ${n.tag ? `<span class="tag ${escapeHtml(n.tag)}">${escapeHtml(n.tag)}</span>` : ""}
          <span class="notice-title">${escapeHtml(n.title)}</span>
          <span class="notice-date">${escapeHtml(n.date)}</span>
        </div>
        ${showBody && n.body ? `<div class="notice-body">${escapeHtml(n.body)}</div>` : ""}
        ${n.link ? `<div style="margin-top:8px"><a href="${escapeHtml(n.link)}" target="_blank" rel="noopener">자세히 보기 →</a></div>` : ""}
      </article>`
    )
    .join("");
}

/* ---------- 팁과 노하우 (data/tips.js → TIPS) ---------- */
function tipCard(t) {
  return `
    <article class="notice" id="${escapeHtml(t.id || "")}">
      <div class="notice-head">
        ${t.category ? `<span class="tag">${escapeHtml(t.category)}</span>` : ""}
        <span class="notice-title">${escapeHtml(t.title)}</span>
        <span class="notice-date">${escapeHtml(t.date)}</span>
      </div>
      ${t.summary ? `<div class="notice-body">${escapeHtml(t.summary)}</div>` : ""}
      ${t.body ? `<details><summary>자세히 보기</summary><div class="notice-body">${escapeHtml(t.body)}</div></details>` : ""}
      ${t.author ? `<div class="meta">작성: ${escapeHtml(t.author)}</div>` : ""}
    </article>`;
}

function renderTips(el, { limit, withFilter = false } = {}) {
  if (!el) return;
  const all = [...(window.TIPS || [])].sort(byDateDesc);
  if (!all.length) return (el.innerHTML = emptyMsg("아직 등록된 팁이 없습니다."));

  if (limit) {
    el.innerHTML = all.slice(0, limit).map(compactItem("tips/index.html", (t) => t.category)).join("");
    return;
  }

  const cats = ["전체", ...new Set(all.map((t) => t.category).filter(Boolean))];
  const draw = (cat) => {
    const list = cat === "전체" ? all : all.filter((t) => t.category === cat);
    el.querySelector(".tip-list").innerHTML = list.map(tipCard).join("");
    el.querySelectorAll(".filter button").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
  };
  el.innerHTML = `
    ${withFilter ? `<div class="filter">${cats.map((c) => `<button data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}</div>` : ""}
    <div class="notice-list tip-list"></div>`;
  el.querySelectorAll(".filter button").forEach((b) => b.addEventListener("click", () => draw(b.dataset.cat)));
  draw("전체");
}

/* ---------- 패치노트 요약 (data/patches.js → PATCHES) ---------- */
function patchCard(p) {
  return `
    <article class="patch ${p.important ? "important" : ""}" id="${escapeHtml(p.version || "")}">
      <div class="notice-head">
        ${p.version ? `<span class="tag version">${escapeHtml(p.version)}</span>` : ""}
        ${p.important ? `<span class="tag 전쟁">중요</span>` : ""}
        <span class="notice-title">${escapeHtml(p.title)}</span>
        <span class="notice-date">${escapeHtml(p.date)}</span>
      </div>
      ${p.summary ? `<p class="patch-summary">${escapeHtml(p.summary)}</p>` : ""}
      ${(p.sections || [])
        .map(
          (s) => `
          <h4>${escapeHtml(s.name)}</h4>
          <ul>${(s.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`
        )
        .join("")}
      ${p.link ? `<a href="${escapeHtml(p.link)}" target="_blank" rel="noopener">공식 패치노트 원문 →</a>` : ""}
    </article>`;
}

function renderPatches(el, { limit } = {}) {
  if (!el) return;
  const all = [...(window.PATCHES || [])].sort(byDateDesc);
  if (!all.length) return (el.innerHTML = emptyMsg("아직 등록된 패치노트가 없습니다."));
  if (limit) {
    el.innerHTML = all.slice(0, limit).map(compactItem("patch/index.html", (p) => p.version, "version")).join("");
    return;
  }
  el.innerHTML = all.map(patchCard).join("");
}

/* ---------- 홈 화면용 짧은 목록 ---------- */
function compactItem(page, tagOf, anchorKey = "id") {
  return (x) => `
    <a class="compact" href="${url(page)}${x[anchorKey] ? "#" + encodeURIComponent(x[anchorKey]) : ""}">
      ${tagOf(x) ? `<span class="tag">${escapeHtml(tagOf(x))}</span>` : ""}
      <span class="compact-title">${escapeHtml(x.title)}</span>
      <span class="notice-date">${escapeHtml(x.date)}</span>
    </a>`;
}

/* ---------- 일정표: 오늘 요일 강조 ---------- */
function highlightToday() {
  const day = ["일", "월", "화", "수", "목", "금", "토"][new Date().getDay()];
  document.querySelectorAll("tr[data-day]").forEach((tr) => {
    if (tr.dataset.day === day) tr.classList.add("today");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout();
  const $ = (id) => document.getElementById(id);
  renderNotices($("recent-notices"), { limit: 3, showBody: false });
  renderNotices($("all-notices"));
  renderTips($("recent-tips"), { limit: 3 });
  renderTips($("all-tips"), { withFilter: true });
  renderPatches($("recent-patches"), { limit: 3 });
  renderPatches($("all-patches"));
  highlightToday();

  // 해시(#id)로 들어오면 해당 항목으로 스크롤하고 펼치기
  if (location.hash) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      target.querySelector("details")?.setAttribute("open", "");
      target.classList.add("highlight");
      target.scrollIntoView({ block: "start" });
    }
  }
});
