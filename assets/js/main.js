/* =========================================================
 * 사이트 공통 설정
 * - 사이트 이름, 섹션 메뉴는 전부 여기서 바꿉니다.
 * - 각 페이지의 <body data-section="..."> 값으로 어느 섹션인지 구분합니다.
 *   (home | clan | tips | patch)
 * ========================================================= */
const SITE = {
  name: "폭풍",
  suffix: "아카이브",
  footer: "정보 공유용 By 거미",
};

// href 는 사이트 최상위 폴더 기준 경로입니다.
const SECTIONS = [
  { id: "home", href: "index.html", label: "홈" },
  {
    id: "clan",
    href: "clan/index.html",
    label: "폭풍 클랜",
    disabled: true, // 준비중: true 면 메뉴·홈 카드가 막히고 clan/ 페이지는 "준비중" 안내만 보입니다. 열 때 false 로.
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
        ${SECTIONS.map((s) =>
          s.disabled
            ? `<span class="disabled" title="준비중">${s.label} (준비중)</span>`
            : `<a href="${url(s.href)}" class="${s.id === sectionId ? "active" : ""}">${s.label}</a>`
        ).join("")}
      </nav>
    </div>`;
  header.querySelector(".nav-toggle").addEventListener("click", () => {
    header.querySelector(".nav").classList.toggle("open");
  });

  // 준비중인 섹션 처리: 그 섹션 페이지는 안내만 보이고, 다른 페이지의 바로가기 카드는 막습니다.
  if (section && section.disabled) {
    const main = document.querySelector("main");
    if (main) main.innerHTML = `
      <h1>${section.label}</h1>
      <p class="lead">준비중입니다. 조금만 기다려 주세요.</p>
      <p><a href="${url("index.html")}">← 홈으로</a></p>`;
  }
  SECTIONS.filter((s) => s.disabled).forEach((s) => {
    document.querySelectorAll(`[data-section-link="${s.id}"]`).forEach((a) => {
      a.removeAttribute("href");
      a.classList.add("disabled");
      a.querySelector("h3")?.insertAdjacentText("beforeend", " (준비중)");
    });
    document.querySelectorAll(`[data-hide-if-disabled="${s.id}"]`).forEach((el) => (el.hidden = true));
  });

  const blocks = [header];
  if (section && section.sub && !section.disabled) {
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
const tipViewUrl = (t) => url(`tips/view.html?id=${encodeURIComponent(t.id)}`);
const tipTags = (t) => (t.category ? `<span class="tag">${escapeHtml(t.category)}</span>` : "");

function tipCard(t) {
  return `
    <article class="notice" id="${escapeHtml(t.id || "")}">
      <div class="notice-head">
        ${tipTags(t)}
        <span class="notice-title">${escapeHtml(t.title)}</span>
        <span class="notice-date">${escapeHtml(t.date)}</span>
      </div>
      ${t.summary ? `<div class="notice-body">${escapeHtml(t.summary)}</div>` : ""}
      ${t.body ? `<details><summary>자세히 보기</summary><div class="notice-body">${escapeHtml(t.body)}</div></details>` : ""}
      ${t.file ? `<div class="patch-links"><a class="btn primary" href="${tipViewUrl(t)}">자세히 보기 →</a></div>` : ""}
      ${t.author ? `<div class="meta">작성: ${escapeHtml(t.author)}</div>` : ""}
    </article>`;
}

function renderTips(el, { limit, withFilter = false } = {}) {
  if (!el) return;
  const all = [...(window.TIPS || [])].sort(byDateDesc);
  if (!all.length) return (el.innerHTML = emptyMsg("아직 등록된 팁이 없습니다."));

  if (limit) {
    el.innerHTML = all
      .slice(0, limit)
      .map(compactItem("tips/index.html", (t) => t.category, "id", (t) => (t.file ? tipViewUrl(t) : null)))
      .join("");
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
const patchId = (p) => p.id || p.date;
const patchViewUrl = (p) => url(`patch/view.html?id=${encodeURIComponent(patchId(p))}`);

function patchTags(p) {
  return `
    ${p.tag ? `<span class="tag version">${escapeHtml(p.tag)}</span>` : ""}
    ${p.important ? `<span class="tag 전쟁">중요</span>` : ""}`;
}

function patchCard(p) {
  return `
    <article class="patch ${p.important ? "important" : ""}" id="${escapeHtml(patchId(p))}">
      <div class="notice-head">
        ${patchTags(p)}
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
      <div class="patch-links">
        ${p.file ? `<a class="btn primary" href="${patchViewUrl(p)}">전체 요약 보기 →</a>` : ""}
        ${p.link ? `<a class="btn" href="${escapeHtml(p.link)}" target="_blank" rel="noopener">공식 원문</a>` : ""}
      </div>
    </article>`;
}

function renderPatches(el, { limit } = {}) {
  if (!el) return;
  const all = [...(window.PATCHES || [])].sort(byDateDesc);
  if (!all.length) return (el.innerHTML = emptyMsg("아직 등록된 패치노트가 없습니다."));
  if (limit) {
    el.innerHTML = all
      .slice(0, limit)
      .map((p) => ({ ...p, id: patchId(p) }))
      .map(compactItem("patch/index.html", (p) => p.tag, "id", (p) => (p.file ? patchViewUrl(p) : null)))
      .join("");
    return;
  }
  el.innerHTML = all.map(patchCard).join("");
}

/* ---------- 상세 보기: 섹션폴더/notes/*.md 를 읽어서 표시 (패치노트, 팁 공용) ---------- */
async function renderDocView(el, { items, folder, idOf, tagsOf }) {
  if (!el) return;
  const id = new URLSearchParams(location.search).get("id");
  const p = (items || []).find((x) => idOf(x) === id);
  if (!p || !p.file) {
    el.innerHTML = emptyMsg(`해당 글을 찾을 수 없습니다. <a href="${url(folder + "index.html")}">목록으로</a>`);
    return;
  }
  document.title = `${p.title} | ${SITE.name} ${SITE.suffix}`;
  try {
    const res = await fetch(url(folder + p.file));
    if (!res.ok) throw new Error(res.status);
    const md = await res.text();
    el.innerHTML = `
      <div class="notice-head view-meta">${tagsOf(p)}<span class="notice-date">${escapeHtml(p.date)}</span></div>
      <div class="md">${mdToHtml(md)}</div>`;
    el.querySelectorAll("[data-widget]").forEach((w) => {
      const fn = (window.WIDGETS || {})[w.dataset.widget];
      if (fn) fn(w);
      else w.innerHTML = emptyMsg("계산기를 불러오지 못했습니다.");
    });
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  } catch (e) {
    el.innerHTML = emptyMsg(
      location.protocol === "file:"
        ? "PC에서 파일을 직접 열면 상세 내용이 보이지 않습니다. 사이트 주소(github.io)에서 확인해 주세요."
        : "파일을 불러오지 못했습니다. data 파일의 file 이름을 확인해 주세요."
    );
  }
}

/* ---------- 간단한 마크다운 → HTML 변환기 ----------
 * 제목(#), 목록(-, *, 1.), 표(|), 인용(>), 구분선(---), **굵게**, *기울임*, `코드`, [링크](주소) 지원 */
function slugify(text) {
  return text
    .replace(/<[^>]+>/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

function mdInline(s) {
  return escapeHtml(s)
    .replace(/\\([\\`*_{}\[\]()#+\-.!~|>])/g, "$1")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|#)[^)\s]*)\)/g, (_, t, h) =>
      `<a href="${h}"${h.startsWith("#") ? "" : ' target="_blank" rel="noopener"'}>${t}</a>`
    );
}

function mdToHtml(src) {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const isList = (l) => /^\s*([-*+]|\d+\.)\s+/.test(l);
  const isHr = (l) => /^\s*(-{3,}|\*{3,})\s*$/.test(l);
  const isSep = (l) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(l);
  const isTableStart = (k) => lines[k].includes("|") && k + 1 < lines.length && isSep(lines[k + 1]);
  const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }

    if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
      const lv = m[1].length, html = mdInline(m[2].trim());
      out.push(`<h${lv} id="${escapeHtml(slugify(html))}">${html}</h${lv}>`);
      i++; continue;
    }
    if (isHr(line)) { out.push("<hr>"); i++; continue; }

    // {{widget:이름}} → assets/js/widgets.js 의 계산기 위젯 자리
    if ((m = line.match(/^\s*\{\{widget:([a-z0-9-]+)\}\}\s*$/))) {
      out.push(`<div class="widget" data-widget="${m[1]}"></div>`);
      i++; continue;
    }

    if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${mdToHtml(buf.join("\n"))}</blockquote>`);
      continue;
    }

    if (isTableStart(i)) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : ""));
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) rows.push(cells(lines[i++]));
      const td = (tag, c, k) => `<${tag}${align[k] ? ` style="text-align:${align[k]}"` : ""}>${mdInline(c)}</${tag}>`;
      out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c, k) => td("th", c, k)).join("")}</tr></thead><tbody>${rows
        .map((r) => `<tr>${r.map((c, k) => td("td", c, k)).join("")}</tr>`)
        .join("")}</tbody></table></div>`);
      continue;
    }

    if (isList(line)) {
      const buf = [];
      while (i < lines.length) {
        const l = lines[i];
        if (isList(l) || (/^\s+\S/.test(l) && buf.length)) { buf.push(l); i++; continue; }
        if (!l.trim()) {
          let j = i;
          while (j < lines.length && !lines[j].trim()) j++;
          if (j < lines.length && (isList(lines[j]) || /^\s+\S/.test(lines[j]))) { i = j; continue; }
        }
        break;
      }
      out.push(mdList(buf));
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*>)/.test(lines[i]) && !isList(lines[i]) && !isHr(lines[i]) && !isTableStart(i)) {
      buf.push(lines[i++].trim());
    }
    if (!buf.length) buf.push(lines[i++].trim());
    out.push(`<p>${mdInline(buf.join(" "))}</p>`);
  }
  return out.join("\n");
}

function mdList(lines) {
  const items = [];
  for (const l of lines) {
    const m = l.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
    if (m) items.push({ ind: m[1].replace(/\t/g, "    ").length, tag: /\d/.test(m[2]) ? "ol" : "ul", text: m[3] });
    else if (items.length) items[items.length - 1].text += " " + l.trim();
  }
  let html = "";
  const stack = [];
  for (const it of items) {
    while (stack.length && it.ind < stack[stack.length - 1].ind) html += `</li></${stack.pop().tag}>`;
    const top = stack[stack.length - 1];
    if (!top || it.ind > top.ind) { stack.push(it); html += `<${it.tag}><li>`; }
    else html += "</li><li>";
    html += mdInline(it.text);
  }
  while (stack.length) html += `</li></${stack.pop().tag}>`;
  return html;
}

/* ---------- 홈 화면용 짧은 목록 ---------- */
function compactItem(page, tagOf, anchorKey = "id", hrefOf = () => null) {
  return (x) => `
    <a class="compact" href="${hrefOf(x) || url(page) + (x[anchorKey] ? "#" + encodeURIComponent(x[anchorKey]) : "")}">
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
  renderDocView($("patch-view"), { items: window.PATCHES, folder: "patch/", idOf: patchId, tagsOf: patchTags });
  renderDocView($("tip-view"), { items: window.TIPS, folder: "tips/", idOf: (t) => t.id, tagsOf: tipTags });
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
