/* =========================================================
 * md 페이지 안에 넣는 계산기 위젯
 * md 파일에 한 줄로 {{widget:이름}} 을 쓰면 그 자리에 아래 위젯이 그려집니다.
 * ========================================================= */
window.WIDGETS = window.WIDGETS || {};

/* ---------- 서버 레벨별 경험치 계산기 ----------
 * 구글 시트 'DI - 폭풍' > 01. 서버 레벨별 경험치 계산기 의 수식을 그대로 옮긴 것
 *   입력(파란 칸): C3 서버 레벨, K7 집합 보상, K8 그림자 전쟁, K9 배틀 패스
 *   고정값은 아래 EXP 에서 바꿀 수 있습니다. */
const EXP = {
  perLevel: 3500000,      // C5  1레벨당 기본 요구 경험치
  firstKill: 2000000,     // I3  성물함/연전 첫 처치 경험치
  gathering: 865000,      // L7  집합 보상 1회 경험치
  shadowWar: 1600000,     // L8  그림자 전쟁 1회 경험치
  battlePass: 972996,     // L9  배틀 패스: (입력값 / 180) × 972,996
  battlePassDiv: 180,
  // C8:C17  서버 레벨 대비 2레벨 단위 경험치 보상률
  rates: [0.8, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.05, 0.05, 0.01],
  // 목표 레벨 선택지 — 서버 레벨은 (목표 레벨 - 20) 으로 자동 설정됩니다. 새 레벨은 여기에 추가하세요.
  targets: [1700, 1800, 1900, 2000],
  gap: 20,
  defaults: { target: 1700, gathering: 8, shadowWar: 4, battlePass: 0 },
};

WIDGETS["exp-calc"] = function (root) {
  const KEY = "exp-calc-inputs-v2";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const v = { ...EXP.defaults, ...saved };
  if (!EXP.targets.includes(Number(v.target))) v.target = EXP.defaults.target;

  const n0 = (x) => Math.round(x).toLocaleString("ko-KR");
  const pct = (r) => `${Math.round(r * 100)}%`;
  const field = (id, label, hint, value) => `
    <label class="calc-field">
      <span class="calc-label">${label}</span>
      <input type="number" inputmode="numeric" min="0" step="1" data-k="${id}" value="${value}">
      ${hint ? `<span class="calc-hint">${hint}</span>` : ""}
    </label>`;
  const select = (id, label, options, value) => `
    <label class="calc-field">
      <span class="calc-label">${label}</span>
      <select data-k="${id}">
        ${options.map((o) => `<option value="${o}"${Number(o) === Number(value) ? " selected" : ""}>${o}</option>`).join("")}
      </select>
    </label>`;

  root.innerHTML = `
    <div class="calc">
      <div class="calc-inputs">
        ${select("target", "목표 레벨", EXP.targets, v.target)}
        ${field("gathering", "집합 보상 (회)", `1회 ${n0(EXP.gathering)}`, v.gathering)}
        ${field("shadowWar", "그림자 전쟁 (회)", `1회 ${n0(EXP.shadowWar)}`, v.shadowWar)}
        ${field("battlePass", "배틀 패스", "", v.battlePass)}
      </div>
      <div class="calc-actions"><button type="button" class="btn" data-reset>기본값으로</button></div>
      <div class="calc-out"></div>
    </div>`;

  const out = root.querySelector(".calc-out");
  const read = (k) => {
    const x = Number(root.querySelector(`[data-k="${k}"]`).value);
    return Number.isFinite(x) && x >= 0 ? x : 0;
  };

  function draw() {
    const t = Math.floor(read("target"));
    const s = t - EXP.gap; // 서버 레벨 = 목표 레벨 - 20
    const g = read("gathering"), w = read("shadowWar"), b = read("battlePass");
    try { localStorage.setItem(KEY, JSON.stringify({ target: t, gathering: g, shadowWar: w, battlePass: b })); } catch (e) {}

    const bands = EXP.rates.map((r, i) => {
      const lo = s + i * 2 + 1;
      return `<tr>
        <td style="text-align:center">+${i * 2 + 1}~${i * 2 + 2}</td>
        <td style="text-align:center">${lo}~${lo + 1}</td>
        <td style="text-align:center">${pct(r)}</td>
        <td style="text-align:right">${n0(EXP.perLevel / r)}</td>
        <td style="text-align:right">${n0((EXP.perLevel * 2) / r)}</td>
      </tr>`;
    }).join("");
    const total20 = EXP.rates.reduce((sum, r) => sum + (EXP.perLevel * 2) / r, 0);

    const lg = g * EXP.gathering, lw = w * EXP.shadowWar, lb = (b / EXP.battlePassDiv) * EXP.battlePass;
    const weekly = lg + lw + lb;
    const kills = [5, 4, 3].map((k) => `<tr><td>${k}성물 기준 레벨업</td><td style="text-align:right">${((EXP.firstKill * k) / EXP.perLevel).toFixed(1)}</td></tr>`).join("");

    out.innerHTML = `
      <div class="calc-summary">
        <div><span>서버 레벨 (목표 레벨 − ${EXP.gap})</span><strong>${s}</strong></div>
        <div><span>주간 콘텐츠 경험치</span><strong>${n0(weekly)}</strong></div>
        <div><span>${s + 1}~${t} 전체 필요 경험치</span><strong>${n0(total20)}</strong></div>
      </div>

      <h3>레벨 구간별 필요 경험치</h3>
      <div class="table-wrap"><table>
        <thead><tr><th style="text-align:center">서버 레벨 대비</th><th style="text-align:center">레벨</th><th style="text-align:center">보상률</th><th style="text-align:right">1레벨당 필요 경험치</th><th style="text-align:right">2레벨 합계</th></tr></thead>
        <tbody>${bands}</tbody>
      </table></div>
      <p class="calc-note">+19~20 구간은 보상률이 1%라 사실상 <strong>성물함으로 커버</strong>합니다.</p>

      <h3>주간 콘텐츠 경험치</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>콘텐츠</th><th style="text-align:center">입력</th><th style="text-align:right">경험치</th></tr></thead>
        <tbody>
          <tr><td>집합 보상</td><td style="text-align:center">${g}</td><td style="text-align:right">${n0(lg)}</td></tr>
          <tr><td>그림자 전쟁</td><td style="text-align:center">${w}</td><td style="text-align:right">${n0(lw)}</td></tr>
          <tr><td>배틀 패스</td><td style="text-align:center">${b}</td><td style="text-align:right">${n0(lb)}</td></tr>
          <tr><td><strong>합계</strong></td><td></td><td style="text-align:right"><strong>${n0(weekly)}</strong></td></tr>
        </tbody>
      </table></div>

      <h3>성물함 / 연전 첫 처치</h3>
      <div class="table-wrap"><table>
        <thead><tr><th>항목</th><th style="text-align:right">값</th></tr></thead>
        <tbody>
          <tr><td>첫 처치 경험치 (1회)</td><td style="text-align:right">${n0(EXP.firstKill)}</td></tr>
          ${kills}
        </tbody>
      </table></div>
      <p class="calc-note">레벨업 수치 = 첫 처치 경험치 × 성물 수 ÷ 1레벨당 기본 요구 경험치(${n0(EXP.perLevel)})</p>`;
  }

  root.addEventListener("input", draw);
  root.addEventListener("change", draw);
  root.querySelector("[data-reset]").addEventListener("click", () => {
    Object.entries(EXP.defaults).forEach(([k, val]) => (root.querySelector(`[data-k="${k}"]`).value = val));
    draw();
  });
  draw();
};
