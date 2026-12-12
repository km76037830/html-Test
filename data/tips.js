/* =========================================================
 * 팁과 노하우 — 새 팁은 맨 위에 { ... }, 한 덩어리를 복사해서 추가하세요.
 *
 *   id       : 영문/숫자 짧은 이름 (링크용, 겹치면 안 됨) 예: "daily-route"
 *   date     : "YYYY-MM-DD" (최신순 정렬 기준)
 *   category : 분류 (같은 글자끼리 필터로 묶입니다) 예: "육성", "장비", "클랜"
 *   title    : 제목
 *   summary  : 한두 줄 요약 (목록에 항상 보임)
 *
 *   내용은 둘 중 하나로 넣습니다.
 *   file     : 긴 글·표가 있는 경우 → tips/notes/ 에 md 파일을 넣고 이름을 적기
 *              예: "notes/fishing.md" → "자세히 보기 →" 버튼이 생깁니다.
 *   body     : 짧은 글인 경우 → 목록에서 바로 펼쳐 보기 (백틱 ` ` 안에서는 줄바꿈 그대로)
 *
 *   author   : 작성자 (선택)
 *
 * 아래 6개는 구글 시트 'DI - 폭풍'의 탭을 옮겨 정리한 것입니다.
 * ========================================================= */
window.TIPS = [
  {
    id: "exp-calculator",
    date: "2026-12-12",
    category: "육성",
    title: "서버 레벨별 경험치 계산기",
    summary: "서버 레벨보다 높아질수록 줄어드는 경험치 보상률과, 레벨당 실제로 필요한 경험치를 정리했습니다.",
    file: "notes/exp-calculator.md",
  },
  {
    id: "pve-eternal",
    date: "2026-12-12",
    category: "장비",
    title: "PVE 능력치와 영원 장비",
    summary: "능력치 상한선, 디버프 종류, 재감·이로운 효과 얻는 곳, 직업별 영원 장비 효과표.",
    file: "notes/pve-eternal.md",
  },
  {
    id: "gems-cost",
    date: "2026-12-12",
    category: "보석·과금",
    title: "전설 보석과 과금",
    summary: "전설 보석 등급별 필요 개수, 보주 가격, 유령 시장·갤러리 뽑기 비용.",
    file: "notes/gems-cost.md",
  },
  {
    id: "familiar",
    date: "2026-12-12",
    category: "사역마",
    title: "사역마",
    summary: "고급 속성 증가율, 사역마별 사용 가능한 속성, 남길 사역마 고르는 기준.",
    file: "notes/familiar.md",
  },
  {
    id: "clan-content",
    date: "2026-12-12",
    category: "클랜",
    title: "클랜 컨텐츠",
    summary: "그림자단·불멸단 요일별 일정과 코르부스 수수께끼 비석 정답 모음.",
    file: "notes/clan-content.md",
  },
  {
    id: "fishing",
    date: "2026-12-12",
    category: "생활",
    title: "낚시 도감",
    summary: "일반부터 신화까지 등급별 물고기와 잡히는 장소(습지·동토·묘지).",
    file: "notes/fishing.md",
  },
];
