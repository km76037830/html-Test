# 폭풍 아카이브

클랜 소식, 플레이 팁, 패치노트 요약을 공유하는 정적 HTML 사이트입니다. GitHub Pages로 무료 호스팅합니다.

## 구성

| 섹션 | 폴더 | 내용 |
|---|---|---|
| 홈 | `index.html` | 세 섹션 바로가기 + 각 섹션 최신 글 |
| 1. 폭풍 클랜 | `clan/` | 클랜 홈 · 공지 · 일정 · 가이드 · 규칙 |
| 2. 팁과 노하우 | `tips/` | 분류별 팁 목록 (분류 필터) |
| 3. 패치노트 요약 | `patch/` | 버전별 핵심 변경점 요약 |

```
clan-site/
├─ index.html              전체 홈
├─ clan/                   1. 폭풍 클랜
│  ├─ index.html  notice.html  schedule.html  guide.html  rules.html
├─ tips/index.html         2. 팁과 노하우
├─ patch/index.html        3. 패치노트 요약
├─ data/                   ★ 글 내용은 여기서 관리 (홈 화면에도 자동 반영)
│  ├─ notices.js           클랜 공지
│  ├─ tips.js              팁
│  └─ patches.js           패치노트 요약
├─ assets/
│  ├─ css/style.css        디자인 (맨 위 :root 에서 색상 변경)
│  └─ js/main.js           사이트 이름, 섹션 메뉴 설정
└─ .nojekyll
```

## 자주 하는 수정

| 하고 싶은 것 | 고칠 파일 |
|---|---|
| 클랜 공지 올리기 | `data/notices.js` |
| 팁 올리기 | 짧은 글은 `data/tips.js`의 `body`, 표가 있는 긴 글은 `tips/notes/`에 md 추가 후 `file`에 이름 |
| 패치노트 요약 올리기 | `patch/notes/`에 md 파일 추가 → `data/patches.js`에 항목 추가 (`file`에 파일 이름) |
| 클랜 일정·가이드·규칙 | `clan/` 안의 해당 html |
| 사이트 이름 / 메뉴 | `assets/js/main.js` 의 `SITE`, `SECTIONS` |
| 색상 | `assets/css/style.css` 맨 위 `--accent` 등 |

`data/` 파일은 맨 위 항목 `{ ... },` 하나를 복사해서 붙여넣고 내용만 바꾸면 됩니다. 각 파일 맨 위 주석에 항목 설명이 있습니다.

GitHub 웹사이트에서 파일을 열고 ✏️(연필) 버튼으로 바로 고쳐도 됩니다. 저장(Commit)하면 1~2분 뒤 사이트에 반영됩니다.

## 새 페이지 추가

1. 비슷한 페이지를 복사해서 이름만 바꿉니다 (예: `clan/members.html`).
2. `<body data-section="clan">` 처럼 섹션 값을 맞춥니다.
3. `assets/js/main.js` 의 `SECTIONS` 에서 해당 섹션 `sub` 목록에 한 줄 추가합니다.

## 내 PC에서 미리보기

`index.html`을 더블클릭하면 브라우저에서 바로 열립니다.

## GitHub Pages 배포 (처음 한 번)

1. GitHub에서 새 저장소 만들기 — **Public** 이어야 무료 Pages 사용 가능
2. 이 폴더를 올리기
   ```
   git remote add origin https://github.com/<계정>/<저장소>.git
   git push -u origin main
   ```
3. 저장소 **Settings → Pages → Build and deployment**
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)` → Save
4. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 에서 접속

## 주의

- Public 저장소라 **누구나 내용을 볼 수 있습니다.** 실명·연락처·클랜 내부 전략은 올리지 마세요.
- 패치노트는 공식 원문을 통째로 옮기지 말고 **직접 요약 + 원문 링크**로 올려주세요.
- `data/*.js`에서 쉼표(`,`)나 따옴표를 빠뜨리면 그 섹션 글이 안 보입니다. 수정 후 사이트에서 꼭 확인하세요.
