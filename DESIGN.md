---
name: 효석의 기술 블로그
description: 흰 종이 위 715px 한 줄 읽기 칸, 숲 녹색 하나로 길을 표시하는 기술 기록 블로그
colors:
  green: "#2F5D50"
  green-dark: "#244A40"
  green-mist: "#EDF3EF"
  green-leaf: "#C8D9CE"
  green-soft: "#83A799"
  text-heading: "#191F28"
  text-body: "#333D4B"
  text-sub: "#4E5968"
  text-lineno: "#8B95A1"
  line: "#E5E8EB"
  line-table: "#D1D6DB"
  surface-gray: "#F2F4F6"
  bg: "#FFFFFF"
  dot-red: "#FF5F57"
  dot-yellow: "#FEBC2E"
  dot-green: "#28C840"
typography:
  headline:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "normal"
  headline-mobile:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "normal"
  title-lg:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "25.6px"
    fontWeight: 700
    lineHeight: 1.35
  title-lg-mobile:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "22.4px"
    fontWeight: 700
    lineHeight: 1.35
  title-md:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "20.8px"
    fontWeight: 700
    lineHeight: 1.35
  title-md-mobile:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "18.2px"
    fontWeight: 700
    lineHeight: 1.35
  title-sm:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  body-mobile:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.6
  small:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.6
  meta:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  meta-strong:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  caption:
    fontFamily: "Blog Sans, Pretendard Variable, Pretendard, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: "Source Code Pro, Blog Sans, Pretendard Variable, Pretendard, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "19.5px"
  code-label:
    fontFamily: "Source Code Pro, Blog Sans, Pretendard Variable, Pretendard, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.5px"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
  circle: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  gutter: "20px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
  column: "715px"
components:
  link-prose:
    textColor: "{colors.green}"
  link-prose-hover:
    textColor: "{colors.green-dark}"
  nav-link:
    textColor: "{colors.text-sub}"
    typography: "{typography.label}"
    padding: "10px 8px"
  nav-link-hover:
    textColor: "{colors.text-heading}"
  chip:
    backgroundColor: "{colors.green-mist}"
    textColor: "{colors.green}"
    typography: "{typography.meta-strong}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
    height: "28px"
  chip-hover:
    textColor: "{colors.green-dark}"
  chip-current:
    backgroundColor: "{colors.green-mist}"
    textColor: "{colors.green}"
  inline-code:
    backgroundColor: "{colors.surface-gray}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.xs}"
    padding: "0.2em 0.45em"
  code-block:
    backgroundColor: "{colors.bg}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
    width: "95%"
  code-window-head:
    backgroundColor: "{colors.surface-gray}"
    textColor: "{colors.text-sub}"
    typography: "{typography.code-label}"
    height: "34px"
  blockquote:
    backgroundColor: "{colors.green-mist}"
    textColor: "{colors.text-body}"
    padding: "16px"
  aside-callout:
    backgroundColor: "{colors.green-mist}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
  fold-card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-heading}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  toc-link:
    textColor: "{colors.text-sub}"
    rounded: "{rounded.xs}"
    padding: "8px 12px"
    width: "250px"
  toc-link-active:
    backgroundColor: "{colors.green-mist}"
    textColor: "{colors.green}"
  post-nav-card:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-heading}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  post-card-thumb:
    rounded: "{rounded.md}"
  post-entry-featured:
    textColor: "{colors.text-heading}"
    typography: "{typography.title-md}"
    rounded: "{rounded.lg}"
    padding: "20px 24px"
  post-entry:
    textColor: "{colors.text-heading}"
    rounded: "{rounded.lg}"
    padding: "16px 20px"
  post-entry-thumb:
    width: "200px"
  post-entry-excerpt:
    textColor: "{colors.text-sub}"
    typography: "{typography.small}"
  post-entry-meta:
    textColor: "{colors.text-sub}"
    typography: "{typography.meta}"
  profile-avatar:
    rounded: "{rounded.circle}"
    size: "96px"
  profile-name:
    textColor: "{colors.text-heading}"
    typography: "{typography.title-sm}"
  profile-bio:
    textColor: "{colors.text-sub}"
  profile-link:
    textColor: "{colors.text-sub}"
    typography: "{typography.small}"
    padding: "2px 0"
  profile-link-hover:
    textColor: "{colors.text-heading}"
  search-dialog:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-body}"
    rounded: "{rounded.lg}"
    width: "560px"
  search-input:
    textColor: "{colors.text-heading}"
    typography: "{typography.body}"
    height: "56px"
    padding: "0 12px 0 20px"
  search-result-hover:
    backgroundColor: "{colors.surface-gray}"
  archive-title:
    textColor: "{colors.text-heading}"
    typography: "{typography.headline}"
  archive-count:
    textColor: "{colors.text-sub}"
  archive-group-title:
    textColor: "{colors.text-heading}"
    typography: "{typography.title-sm}"
---

# Design System: 효석의 기술 블로그

## Overview

**Creative North Star: "숲 녹색 책갈피를 꽂은 흰 공책"**

흰 종이 한 장에 715px 한 줄 읽기 칸이 가운데 놓입니다. 헤더, 본문, 글 끝, 푸터가 모두 이 칸을 같이 씁니다. 글자는 회색 세 단계로만 위계를 만들고, 색은 숲 녹색 하나만 씁니다. 녹색은 "여기를 누르면 이동한다, 지금 여기다"를 알리는 책갈피 역할입니다. 장식으로 쓰지 않습니다.

면은 두 가지뿐입니다. 녹색 정보(인용, 강조 상자, 칩, TOC 현재 위치)는 안개 녹색 면, 구조 정보(코드 창 머리, 인라인 코드)는 회색 면입니다. 눌러서 열거나 이동하는 상자(이전/다음 카드, 시리즈 상자, 접이식 목차)는 면 없이 흰 바탕 + 1px 선입니다. 선은 1px 연회색(연선)이 제목 구분, 테두리, 소목차 선을 맡고, 표 칸과 hover 테두리만 한 단계 짙은 표 선을 씁니다. 그림자는 "떠 있는 물건" 두 개(코드 창, 검색 창)에만 있습니다.

글이 곧 포트폴리오라서 이 시스템은 읽기를 위해서만 움직입니다. 제목 줄간격은 1.35 아래로 좁히지 않고, 한글은 단어 중간에서 끊지 않습니다. 움직임은 TOC 소목차가 0.25초 높이로 펼쳐지는 것과 hover 색 바뀜 정도입니다. 다크모드는 없습니다. 브라우저가 색을 강제로 뒤집지 않게 `color-scheme: only light`로 알립니다.

**Key Characteristics:**
- 715px 가운데 한 칸. 1401px 이상에서만 칸 밖 오른쪽에 250px TOC가 붙고, 본문 위치는 안 바뀜
- 포인트 색은 숲 녹색 하나. 제목, 본문, 굵은 글씨, 코드, 헤더 메뉴에는 녹색 없음
- 자간은 어디서나 `normal`
- 흰 바탕 코드 창: 회색 머리 띠 + 점 3개 + 언어 이름 + 복사, 줄 번호 칸, 은은한 그림자
- 평평한 면 + 1px 선. 그림자는 떠 있는 것 두 개에만

## Colors

흰 바탕 위에 차가운 회색 글자 세 단계와 숲 녹색 한 가지, 그리고 그 녹색을 아주 옅게 푼 면 하나로 된 팔레트입니다.

### Primary
- **숲 녹색** (green): 본문 링크 글자와 밑줄, TOC 현재 위치 글자와 왼쪽 3px 선, 인용문 왼쪽 선, 칩 글자, 지금 보는 묶음 칩 테두리, 시리즈 현재 편 글자와 왼쪽 3px 선, 시리즈 칸 막대의 지금 편, 검색 일치 부분 글자, 검색 빈 결과 링크, 포커스 테두리(2px, 바깥 2px), 검색 입력 커서.
- **짙은 숲 녹색** (green-dark): 녹색 링크와 칩의 hover 글자.
- **안개 녹색** (green-mist): 녹색 계열 면 하나. 인용문, 강조 상자, 칩, TOC 현재 위치, 시리즈 현재 편, 검색 일치 부분 바탕.
- **연한 잎 녹색** (green-leaf): 칩 테두리, 시리즈 칸 막대의 지나온 편, 글자 선택(::selection) 바탕. 장식 전용, 글자색으로 안 씀.
- **부드러운 잎 녹색** (green-soft): 썸네일 없는 카드의 그라데이션 밝은 끝(녹색 → 잎 녹색, 135deg). 장식 전용.

### Neutral
- **먹색 제목** (text-heading): 글 제목, 본문 h2~h4, 섹션 제목, 표 머리글, 조용한 링크(메뉴·TOC·푸터·작성자·프로필)와 복사·닫기 버튼의 hover 도착 색. 녹색 링크와 칩은 짙은 숲 녹색으로, 카드는 테두리나 밑줄로 hover를 알립니다.
- **본문 회색** (text-body): 본문, 목록, 굵은 글씨, 인용문 글자, 인라인 코드 글자. 흰 바탕 대비 약 11:1.
- **보조 회색** (text-sub): 날짜, 메뉴, TOC 링크, 캡션, 각주, 코드 언어 이름, 작성자 소개, 카드 날짜. 보조 글자색은 이것 하나뿐(대비 약 7.1:1).
- **눈금 회색** (text-lineno): 코드 줄 번호만. 대비 약 3:1이라 다른 글자에는 쓰지 않습니다.
- **연선** (line): 1px 선 전부. h2·h3 아래 구분선, 코드 창 테두리와 머리 띠 아래 선, 줄 번호 구분선, 인라인 코드 테두리, TOC 소목차 선, 홈·아카이브 글 카드와 이전/다음 카드 테두리, 시리즈 상자·접이식 목차 테두리, 검색 닫기 버튼 테두리, 푸터 위 선, 검색 바 아래 선.
- **표 선** (line-table): 표 칸 테두리. 홈·아카이브 글 카드, 이전/다음 카드, 시리즈 상자·접이식 목차의 hover 테두리, 얇은 스크롤바 색에도 쓰입니다.
- **회색 면** (surface-gray): 코드 창 머리 띠, 인라인 코드 바탕, 검색 결과·시리즈 목록 hover, 아바타 자리.
- **종이 흰색** (bg): 페이지와 코드 창, 검색 창 바탕. 단색, 그림 없음.

### Window Dots
- **창 머리 점** (dot-red, dot-yellow, dot-green): 코드 창 머리 띠 왼쪽의 점 3개만. 장식 전용이라 글자, 면, 선에는 쓰지 않습니다.

### Named Rules
**The One Bookmark Rule.** 녹색은 "누를 수 있음, 지금 여기, 포커스"에만 씁니다. 제목, 본문, 굵은 글씨, 코드 하이라이트, 헤더 메뉴와 아이콘은 녹색이 아닙니다.

**The Underlined Link Rule.** 본문 링크는 늘 밑줄(1px, 아래 3px 띄움)이 있습니다. 녹색과 본문 회색 대비가 1.5:1뿐이라 색만으로는 구분이 안 됩니다. 메뉴, TOC, 카드 제목은 각자 규칙(hover 색 또는 hover 밑줄)을 따릅니다.

**The Two Surfaces Rule.** 면은 안개 녹색(녹색 정보)과 회색(구조 정보) 두 가지뿐입니다. 왼쪽 3px 녹색 선이 있으면 인용, 면만 있으면 강조 상자입니다.

## Typography

**Body Font:** Pretendard Variable. 사이트에 둔 서브셋 "Blog Sans"로 씀(OFL 예약 이름 규칙 때문에 이름만 다르고 모양은 같음). 굵기 축은 400~700만. 서브셋에 없는 글자는 시스템 산세리프와 Apple SD Gothic Neo로
**Label/Mono Font:** Source Code Pro 400 (Google Fonts의 latin 조각을 사이트에 둠, 한글은 Blog Sans로 넘김)

**Loading:** 글꼴은 전부 사이트 파일이고 외부 CSS가 없습니다. Blog Sans는 두 조각입니다. A(사이트에 쓰인 글자 + 영문·문장 부호, 약 130KB)는 모든 페이지가 head에서 미리 받고, B(A에 없는 상용 한글 KS X 1001·자모·기호, 약 220KB)는 그 글자가 화면에 있을 때만 받습니다. `_tools/subset-fonts.py`가 빌드 결과에서 글자를 모아 두 조각과 `_sass/blog/_font-subset.scss`를 만듭니다. blog.js가 화면에 넣는 글자도 A에 들어갑니다(빠지면 그 한 글자 때문에 모든 페이지가 B를 받음).

**Character:** 한 가족 산세리프가 제목부터 캡션까지 다 맡고, 굵기(700/600/500/400)와 회색 단계로만 위계를 만듭니다. 코드만 Source Code Pro로 바뀝니다.

### Hierarchy
- **Headline** (700, 32px / 모바일 24px, 1.35): 글 제목 h1과 본문 h2, 아카이브 제목. 크기가 같고, h2는 아래 1px 선으로 구분합니다.
- **Title Large** (700, 25.6px / 모바일 22.4px, 1.35): 본문 h3. 아래 1px 선 있음.
- **Title Medium** (700, 20.8px / 모바일 18.2px, 1.35): 본문 h4. 선 없음.
- **Title Small** (700, 20px, 1.35): 로고 글자, 글 끝 섹션 제목("댓글", "관련 글"), 아카이브 묶음 이름.
- **Body** (400, 16px, 1.75 / 모바일 1.8): 본문, 표(16px). 모바일에서도 16px. 문단 위아래 16px.
- **Label** (500, 15px): 헤더 메뉴, 날짜(400), 시리즈 목록(400), 아카이브 글 수(400). 이전/다음 카드 제목, 시리즈 이름, "목차" 요약 줄은 15px/600.
- **Small** (400, 14px): TOC 링크, 작성자 소개, 푸터 저작권 줄, 각주, 검색 발췌. 프로필·작성자·푸터 링크는 14px/500.
- **Meta** (400, 13px, 1.5): 이전/다음 라벨, 카드 날짜·"N분 소요", 수정일. 사이트의 날짜는 크기와 상관없이 모두 400입니다.
- **Meta Strong** (500, 13px, 1.5): 칩. 칩 안 글 수는 400.
- **Caption** (400, 12px): figcaption, 줄 번호(mono). 코드 복사 버튼과 검색 닫기 버튼은 12px/500.
- **Code** (Source Code Pro 13px, 줄높이 19.5px): 코드 블록. 인라인 코드는 0.85em.
- **Code Label** (Source Code Pro 11px, 대문자, 자간 0.5px): 코드 창의 언어 이름.

### Named Rules
**The Normal Tracking Rule.** 자간은 본문, 제목 모두 `normal`. 음수 자간은 쓰지 않습니다.

**The Two-Line Title Rule.** 제목 줄간격은 1.35. 두 줄 제목이 흔해서 이보다 좁히지 않습니다.

**The Keep-All Rule.** `word-break: keep-all`은 본문 글자(본문, 제목, TOC, 카드 제목)에만 겁니다. 인라인 코드와 본문 링크는 `overflow-wrap: anywhere`로 넘칠 때 끊습니다. `*` 전체에 걸지 않습니다.

**The Balanced Title Rule.** 글 제목, 아카이브 제목, 카드 제목(홈·관련 글·이전/다음), 본문 h2~h4는 `text-wrap: balance`로 두 줄 제목의 줄 길이를 고르게 해서 끝줄에 낱말 하나만 남지 않게 합니다. 두 줄 자르기(`-webkit-line-clamp`)와 같이 동작하고, 지원하지 않는 브라우저는 보통 줄바꿈입니다.

## Layout

모든 화면 요소가 한 칸을 같이 씁니다. 폭은 `min(715px, 100% - 40px)`, 화면 가운데. 모바일 좌우 여백은 20px입니다.

- **세로 리듬:** 4 / 8 / 16 / 24 / 32 / 48 / 64px 단계. 헤더 위 32px(모바일 24px) → 글 제목 위 64px(모바일 40px) → 날짜 8px → 시리즈 상자 24px → 본문 40px(모바일 32px). 본문 제목 위 48px, 아래 16px, 선과 글자 사이 12px. 글 끝은 64px 띄우고, 작성자 카드와 이전/다음은 40px, 댓글 64px, 관련 글 80px, 푸터 96px.
- **코드 창:** 본문 칸의 95% 폭, 가운데, 위아래 32px. 480px 이하에서 폭 100%, 둥글기 0.
- **TOC:** 1401px 이상에서만. 본문 칸 오른쪽 밖 20px, 폭 250px, 본문 첫 줄 높이에서 시작해 위 32px에 sticky. 최대 높이 80vh, 넘치면 안쪽 스크롤. 1400px 이하에서는 오른쪽 TOC 대신 시리즈 상자 아래, 본문 위에 접이식 목차가 나옵니다.
- **글 끝 그리드:** 이전/다음은 2열(간격 16px), 관련 글 카드는 2열(세로 32px, 가로 24px). 768px 이하에서 둘 다 1열.
- **홈 세로 리듬:** 헤더 → 프로필 64px(모바일 40px) → 글 목록 48px → 카드 사이 16px. 카드는 1열이고 715px 칸 폭을 그대로 씁니다. 모든 글이 최신순으로 한 페이지에 이어집니다(페이지 나누기 없음).
- **아카이브 세로 리듬 (카테고리·태그):** 헤더 → 제목 64px(모바일 40px) → 글 수 줄 8px → 칩 색인 32px → 묶음 48px → 묶음 이름 아래 16px에 카드 목록. 카드는 홈 가로형 카드와 목록 그대로(카드 사이 16px). 주소 `#묶음`으로 오면 묶음 머리가 화면 위 32px에 멈춥니다(scroll-margin-top).
- **단독 페이지 세로 리듬 (About):** `_layouts/page.html`. 글 페이지의 머리·본문 규칙을 그대로 씁니다. 헤더 → 제목 64px(모바일 40px) → 본문 40px(모바일 32px) → 푸터 96px. 날짜, 시리즈 상자, TOC, 글 끝 섹션은 없습니다.
- **헤더:** 데스크톱은 로고 왼쪽, 메뉴 4개 + 돋보기 오른쪽 한 줄. 768px 이하에서는 로고 한 줄 + 메뉴·돋보기 한 줄. 햄버거 없음. 메뉴 첫 글자와 돋보기 그림은 음수 여백으로 칸 끝에 맞춥니다.
- **화면 구분:** 모바일 768px 이하, 코드 480px 이하, 오른쪽 TOC 1401px 이상(그 아래는 접이식 목차).

## Elevation & Depth

기본은 평평합니다. 깊이는 1px 연선과 두 가지 면으로 나눕니다. 그림자는 한 종류뿐이고, 본문 흐름 위에 "떠 있는 물건"에만 씁니다.

### Shadow Vocabulary
- **떠 있는 창** (`box-shadow: 0 5px 20px rgba(0, 0, 0, .12)`): 코드 창과 검색 창. 다른 곳에는 안 씁니다.
- **검색 뒤 흐림** (`background: rgba(25, 31, 40, .28)` + `backdrop-filter: blur(6px)`): 검색 창이 열릴 때 뒤 화면에만.

### Named Rules
**The Only Floaters Rule.** 그림자는 코드 창과 검색 창 두 개만(그림 크게 보기 창은 어두운 뒤 화면만 있고 그림자 없음). 카드, 칩, 시리즈 상자, 접이식 목차, 헤더는 평평합니다. 카드 hover는 그림자가 아니라 테두리 색이나 제목 밑줄로 알립니다.

## Shapes

부드럽지만 작은 둥글기입니다. 크기가 클수록 조금 더 둥급니다.

- **2px:** 검색 일치 부분(`mark`) 하나뿐인 예외.
- **4px:** 인라인 코드, TOC 링크, 복사 버튼, 건너뛰기 링크. TOC 현재 위치는 왼쪽 선이 붙어서 `0 4px 4px 0`.
- **6px:** 인용문 오른쪽 모서리(`0 6px 6px 0`), 검색 닫기 버튼.
- **8px:** 코드 창, 강조 상자, 본문 이미지, 카드 썸네일, 헤더 돋보기 버튼.
- **12px:** 홈·아카이브 글 카드, 이전/다음 카드, 시리즈 상자, 접이식 목차, 검색 창.
- **알약(999px):** 칩. **원(50%):** 홈 프로필·작성자 아바타, 그림 크게 보기 닫기 버튼.
- **선:** 모든 테두리는 1px. 굵은 선은 인용문, TOC 현재 위치, 시리즈 목록 현재 편의 왼쪽 3px 녹색 선뿐입니다.

## Components

### 링크
- **본문 링크:** 숲 녹색 글자 + 1px 밑줄(3px 띄움). hover는 짙은 숲 녹색.
- **조용한 링크:** 메뉴, 오른쪽 TOC, 푸터, 작성자 링크는 보조 회색이고 hover에 먹색으로 바뀝니다(접이식 목차는 본문 회색 + hover 밑줄). 녹색이 아닙니다. 프로필·작성자·푸터 링크는 글자가 작아서 투명한 `::after`로 누르는 자리만 높이 44px까지 넓힙니다(보이는 크기와 간격은 그대로).
- **포커스:** 어디서나 2px 숲 녹색 outline, 2px 띄움. 안쪽이 잘리는 곳(복사 버튼 -3px, 검색 결과·TOC 링크·넘치는 코드 -2px)은 안으로 당깁니다.
- **hover는 마우스에서만:** 모든 hover 모양은 `@media (hover: hover)` 안에 있어서, 터치 기기에서 누른 뒤 테두리·밑줄·면이 남지 않습니다. 포커스 모양은 따로라서 그대로입니다.
- **외부 링크:** 새 탭으로 열고, 화면 읽기 프로그램에만 "(새 탭)"을 덧붙입니다.

### 칩 (태그·카테고리)
- **Style:** 알약, 안개 녹색 바탕, 숲 녹색 글자 13px/500, 1px 연한 잎 녹색 테두리, 최소 높이 28px, 안쪽 2px 10px.
- **State:** hover에 테두리가 숲 녹색, 글자가 짙은 숲 녹색으로 바뀝니다(테두리 색 0.2초 ease-out). 칩은 늘 링크입니다.
- **지금 보는 묶음 (current):** 면은 안개 녹색 그대로, 테두리만 숲 녹색 + 글자 600. `aria-current="true"`로 붙고, 한 번에 칩 하나만. 녹색 채운 칩은 쓰지 않습니다(세 번째 면이 생김).
- **글 수:** 칩 이름 뒤 6px 띄워 숫자(400, 고정폭 숫자 `tabular-nums`). 색은 칩 글자와 같음. 화면 읽기 프로그램에는 ", 글 N개"로 읽힙니다.
- **자리:** 글 끝에는 태그 칩만, 홈·아카이브 카드에는 카테고리 칩만 둡니다. 같은 이름의 태그와 카테고리가 한 줄에 두 번 나오지 않게 합니다.

### 코드 창 (시그니처)
흰 본문 사이에 흰 창이 살짝 떠 있는 모양입니다.
- **몸통:** 흰 바탕, 1px 연선, 8px 둥글기, 떠 있는 창 그림자. pre 안쪽 16px 20px, 긴 줄은 가로 스크롤(줄바꿈 안 함). 실제로 넘치는 pre만 Tab으로 들어가서 화살표로 스크롤합니다(blog.js, 화면 폭이 바뀌면 다시 잼).
- **머리 띠:** 34px 회색 면 + 아래 1px 연선. 왼쪽에 점 3개(#ff5f57, #febc2e, #28c840, 지름 11px, 18px 간격), 그 옆 언어 이름(Code Label), 오른쪽 복사 버튼(12px/500 보조 회색, hover 먹색). 누르면 1.5초 동안 "복사됨", 클립보드가 없거나 거부되면 "복사 실패"로 바뀌고 화면 읽기 프로그램에도 알립니다. 띠와 점은 CSS로 먼저 그려서 JS가 늦어도 화면이 안 밀립니다.
- **줄 번호:** 왼쪽 48px 칸, 12px 눈금 회색, 오른쪽 1px 연선. JS가 있을 때만 생기고 복사에 안 딸려 옵니다.
- **하이라이트:** Rouge `github` 밝은 테마. 녹색 포인트를 넣지 않습니다.

### 인라인 코드
- 회색 면, 본문 회색 글자, 1px 연선, 4px 둥글기, 안쪽 0.2em 0.45em, 0.85em. 줄 끝에서 끊기면 조각의 끊긴 쪽은 테두리 없이 열립니다(box-decoration-break 기본값 slice). clone은 끊긴 조각 끝 테두리가 본문 칸 밖으로 3~7px 나가서 쓰지 않습니다.

### 표
- 글자 16px, 본문 줄간격. 머리글 700 먹색 왼쪽 정렬. 모든 칸 1px 표 선 테두리, 안쪽 8px. 폭 100%.
- **칸 최소 폭 8em.** 없으면 keep-all 한글이 단어마다 줄을 바꿔서 폰에서 칸 하나가 열 줄 넘게 길어집니다. 칸 폭 합이 본문 칸보다 넓으면 표만 가로 스크롤(얇은 스크롤바, 표 선 색). 넘칠 때만 Tab이 들어갑니다(코드 창과 같은 규칙). 표 안 인라인 코드는 anywhere 대신 break-word로 끊습니다.

### 그림 (본문·썸네일)
- **본문 그림:** 8px 둥글기, 원본이 본문 칸보다 작으면 원본 폭 그대로. 첫 장만 바로(먼저) 받고 나머지는 화면 가까이 오면 받습니다. 크기 목록(`_data/images.yml`, `_tools/image-sizes.py`가 만듦)에 있는 그림은 width·height가 붙어서 늦게 와도 글이 안 밀리고, 크기별 주소(imgur 640·1024·원본 WebP)에서 화면에 맞는 것을 고릅니다. 원본보다 큰 버전은 쓰지 않습니다. 목록에 없는 새 그림은 원본 주소 그대로 나옵니다. 가장자리는 안쪽 1px 선(`outline: 1px solid rgb(0 0 0 / .1)`, `outline-offset: -1px`)이라 흰 배경 그림도 종이와 경계가 보입니다. 팔레트 색이 아니라 순수 검정 10%라서 그림 가장자리에 색 띠가 안 생기고, 크게 보기 링크의 포커스 링은 이 선 바깥 2px에 따로 그려집니다.
- **본문 칸보다 큰 그림은 크게 보기:** 크기 목록에서 가로가 715px보다 큰 그림은 원본 주소(사본이 있으면 가장 큰 사본) 링크로 감쌉니다. 밑줄 없음, 커서 zoom-in, 포커스 링은 그림 둘레. 누르면 페이지 위 창(`<dialog>`)에 그림을 화면 크기만큼 띄웁니다. 뒤 화면은 먹색 80%, 그림은 8px 둥글기 + 흰 바탕(투명 PNG용), 오른쪽 위에 44px 닫기 버튼(먹색 60% 원 안에 흰 ×). 그림·뒤 화면·닫기 버튼 어디를 눌러도, ESC로도 닫히고 포커스는 누른 그림으로 돌아갑니다. 본문 그림의 srcset을 그대로 넘겨서 화면에 맞는 크기를 받습니다. 읽는 이름은 alt이고 새 탭으로 열리지 않습니다(⌘·Ctrl·Shift 클릭은 브라우저대로 원본을 새 탭·새 창에). JS가 없으면 링크대로 원본이 열립니다. alt가 빈 장식 그림과 목록에 없는 그림은 링크가 없습니다. 캡션은 링크 밖에 그대로 있습니다. 화면에서만 감싸고 feed·검색은 원본 그대로입니다(`_layouts/post.html`, `blog.js`, `_img-view.scss`).
- **본문 그림 캡션:** `![alt](주소 "캡션")`처럼 주소 뒤 따옴표에 쓴 글이 그림 아래 가운데 캡션(`figcaption`)이 됩니다. 그림 한 장만 있는 문단일 때만 바뀌고, 따옴표 글은 마우스 말풍선(title)에서 빠집니다. alt는 화면 읽기 프로그램용으로 그대로 남습니다. 따옴표가 없으면 캡션도 없습니다. 화면에서만 바꾸고 feed·검색은 원본 그대로입니다(`_layouts/post.html`).
- **썸네일:** 칸을 꽉 채워 잘라 보여 주는 그림이라 가로 1024까지만 씁니다(최신 글 카드도 같음).
- **크기별 주소가 없는 호스트의 큰 그림**(imgchest 3장)은 `assets/images/posts/`의 WebP 사본(640·1024·1600)으로 화면에서만 바꿔 끼웁니다. 글 마크다운·front matter·og 메타는 원본 주소 그대로입니다.

### 인용문과 강조 상자
- **인용문:** 안개 녹색 면 + 왼쪽 3px 숲 녹색 선, 안쪽 16px, 둥글기 0 6px 6px 0. 글자는 본문과 같음.
- **강조 상자(`<aside>`):** 안개 녹색 면만, 8px 둥글기, 안쪽 16px 20px. 왼쪽 선 없음.

### 시리즈 상자
- **접는 카드 (접이식 목차와 같은 틀):** 제목 바로 아래. 이전/다음 카드와 같은 흰 바탕, 1px 연선, 12px 둥글기, 안쪽 좌우 20px, 그림자 없음. 요약 줄에 hover하면 테두리가 표 선 색으로 짙어집니다(0.2초 ease-out). `_sass/blog/_fold-card.scss`.
- **요약 줄 (`<summary>`):** 위아래 16px 안쪽까지 덮어서 접힌 카드는 어디를 눌러도 열립니다(높이 92px). 왼쪽에 "시리즈" 13px 보조 회색 + 이름 15px/600 먹색, 오른쪽에 `3 / 10`(13px 보조 회색, 지금 편 숫자만 먹색 600, 고정폭 숫자)과 화살표. 화면 읽기 프로그램에는 숫자 대신 "10편 중 3편"으로 읽힙니다. 화살표는 TOC 소목차 화살표와 같은 모양으로 접힘 →, 펼침 ↓(90도 회전)이고 애니메이션은 없습니다.
- **칸 막대:** 요약 줄 아래 12px, 편마다 한 칸(높이 4px, 알약, 간격 3px). 지나온 편은 연한 잎 녹색, 지금 편은 숲 녹색, 남은 편은 연선 색. 접어도 보여서 "어디쯤인지"를 숫자 없이도 알 수 있습니다. 장식이라 화면 읽기 프로그램에는 숨깁니다.
- **접기:** 5편 이상이면 접힌 채, 4편 이하면 펼친 채로 시작합니다. `<details>`라서 JS 없이 동작합니다.
- **목록:** 01부터 두 자리 번호(13px 보조 회색) + 제목 15px/400 본문 회색. 제목 앞 `[시리즈 #N]` 머리말은 번호와 겹쳐서 화면에서만 뺍니다. 항목 안쪽 8px 12px, 왼쪽 3px 투명 선, 둥글기 `0 4px 4px 0`, hover에 회색 면 + 먹색. 현재 편은 TOC 현재 위치와 같은 안개 녹색 면 + 숲 녹색 글자 600 + 왼쪽 3px 숲 녹색 선.

### 목차 (TOC)
- **링크:** 14px/400 보조 회색, 안쪽 8px 12px, 4px 둥글기, 왼쪽 3px 투명 선. 테두리 카드와 "목차" 제목 없음.
- **현재 위치:** 안개 녹색 면 + 숲 녹색 글자 600 + 왼쪽 3px 숲 녹색 선. 한 항목에만 붙습니다.
- **소목차:** 왼쪽 12px 들여서 1px 연선. 접혀 있다가 그 h2 섹션에 들어가면 펼쳐집니다(grid 행 높이 0.25초, `cubic-bezier(.22, 1, .36, 1)`). 화살표(32×37px, 펼치면 90도 회전)로 직접 열 수도 있습니다. OS 동작 줄이기면 애니메이션 없음. JS가 없으면 다 펼친 채로 보입니다.
- **접이식 목차 (1400px 이하):** `<nav aria-label="목차">` 안의 `<details>`, 요약 줄은 "목차". 시리즈 상자와 같은 흰 접는 카드·화살표 규칙(접힘 →, 펼침 ↓, 애니메이션 없음)이고, 요약 줄은 "목차" 15px/600 먹색 하나(높이 54.5px, 테두리 포함 56.5px)입니다. 접힌 채로 시작합니다. 안은 오른쪽 TOC와 같은 h2·h3 목록을 다 펼쳐 보여 주고, 링크는 15px/400 본문 회색, 위아래 6px(누르는 자리 36px), hover에 먹색 + 밑줄. 소목차 선은 오른쪽 TOC와 같습니다. 현재 위치 표시와 소목차 접기는 없고 JS 없이 동작합니다. 1401px 이상에서는 `display: none`이라 "목차" 내비게이션이 하나만 잡힙니다. 제목이 없는 글에는 안 그립니다.

### 내비게이션
- **헤더:** 흰 바탕, 715px 칸 안, 고정 안 함, 아래 선 없음. 로고는 32px 브랜치 h 그림(`logo.svg`, 먹색 선) + 8px 띄워 20px/700 먹색 글자. 그림은 장식이라 화면 읽기 프로그램엔 글자만 읽힙니다. 메뉴는 "글 · 카테고리 · 태그 · 소개" 네 개이고, 들어간 페이지 h1과 같은 낱말을 씁니다(홈 h1은 사이트 이름). 메뉴는 15px/500 보조 회색, 안쪽 10px 8px, hover 먹색. 지금 페이지 메뉴는 `aria-current="page"` + 먹색(그래서 헤더는 `include_cached` 대신 `include`). 돋보기는 44×44px 버튼 안 20px SVG(선 1.75).
- **푸터:** 위 1px 연선, 안쪽 32px 0 48px, 가운데 정렬 14px 보조 회색. GitHub·피드 링크(500) + 저작권 줄.

### 카드
- **이전/다음 카드:** 흰 바탕, 1px 연선, 12px 둥글기, 안쪽 16px 20px. "이전 글/다음 글" 13px 보조 회색 + 제목 15px/600 먹색 두 줄까지. hover에 테두리가 표 선 색으로 짙어지고 제목에 밑줄. 다음 글은 오른쪽 열, 오른쪽 정렬(모바일은 왼쪽).
- **댓글:** giscus 스크립트는 댓글 칸 600px 앞에 오면 넣습니다. 그 전까지 "댓글 불러오는 중…"(보조 회색)이 보이고, giscus 신호가 오면 지웁니다. 10초 안에 신호가 없으면 "댓글을 불러오지 못했습니다. 새로고침해 보세요."로 바꿉니다(`blog.js`).
- **글 카드 (관련 글, 홈에서 다시 씀):** 테두리 없음. 16:9 썸네일(8px 둥글기, 없으면 데스크톱 2열에서는 숲 녹색 → 부드러운 잎 녹색 135deg 그라데이션, 안에 글자 없음. 768px 이하 한 열에서는 그림 칸을 안 그림) + 제목 16px/600 먹색 두 줄 + 날짜 13px 보조 회색. hover에 제목 밑줄.
- **작성자 카드:** 테두리 없음. 72px 원형 아바타 + 이름 16px/700 + 소개 14px + 링크 14px/500.
- **최신 글 카드 (홈 맨 위 한 장):** 1px 연선, 12px 둥글기, 그림자 없음. 16:9 이미지가 카드 위에 여백 없이 붙고, 위 모서리는 카드 둥글기로 잘립니다. 아래 안쪽 20px 24px. 제목 20.8px/700 먹색, 줄간격 1.35, 자르지 않음. 발췌 15px 보조 회색, 줄간격 1.7, 세 줄까지(제목 아래 8px). 날짜 · "N분 소요" 13px 보조 회색(발췌 아래 12px). 칩과 배지 없음.
- **가로형 글 카드 (홈 나머지 글):** 1px 연선, 12px 둥글기, 그림자 없음. 왼쪽 200px 썸네일이 카드 높이만큼 꽉 찹니다. 썸네일은 자기 둥글기가 없고 카드 둥글기로 모서리가 잘립니다. 그림이 카드 높이를 늘리지 않고 글 높이를 따라갑니다. 오른쪽 안쪽 16px 20px에 제목 16px/600 먹색(줄간격 1.5, 두 줄까지) + 발췌 14px 보조 회색(줄간격 1.6, 두 줄까지, 제목 아래 4px). 8px 아래 한 줄에 왼쪽 날짜 · "N분 소요" 13px 보조 회색, 오른쪽 카테고리 칩(간격 8px). 좁으면 칩이 다음 줄로 내려갑니다.
- **홈 카드 공통 동작:** 제목 링크를 카드 전체로 늘려서 카드 어디를 눌러도 글로 갑니다. 칩만 그 위에 올라와 따로 눌립니다. hover에 테두리가 표 선 색으로 짙어지고(0.2초 ease-out) 제목에 밑줄(3px 띄움). 키보드 포커스는 카드 전체에 2px 숲 녹색 outline(2px 띄움). `:has()`가 없는 브라우저에서는 제목 링크 자체 포커스가 보입니다. 썸네일 없는 글은 16:9 자리(최신 글 카드, 768px 이하 모든 카드)에서는 그림 칸을 안 그리고 제목부터 시작합니다. 가로형 200px 칸과 데스크톱 관련 글 카드에서만 숲 녹색 → 부드러운 잎 녹색 135deg 그라데이션.
- **홈 카드 768px 이하:** 모든 카드가 세로형. 16:9 이미지가 위에 전체 폭으로, 글이 아래로 옵니다. 안쪽은 둘 다 16px 20px. 가로형 제목도 자르지 않고 다 보여 줍니다. 발췌는 그대로 두 줄(최신 글은 세 줄).
- **홈 프로필:** 테두리 없음, 가운데 정렬. 96px 원형 아바타(그림 전에는 회색 면) → 16px 아래 이름 20px/700 먹색 → 4px 아래 소개 15px/400 보조 회색 → 8px 아래 링크 14px/500 보조 회색(간격 16px), hover에 먹색. 메일 말고 다른 링크(GitHub)는 `rel="me"`. 위치 정보는 넣지 않습니다.

### 아카이브 (카테고리·태그)
- **구성:** 페이지 머리(제목 + 글 수 줄 "태그 N개 · 글 N개") → 칩 색인 → 고른 묶음 하나. 두 페이지가 같은 틀을 씁니다.
- **칩 색인:** 모든 묶음을 칩(글 수 포함)으로 한 덩어리에. 글 많은 순, 같으면 이름순. 간격 8px, 넘치면 다음 줄로.
- **묶음:** 이름(Title Small, 먹색) 옆에 "글 N개"(15px/400 보조 회색). 그 아래 홈 가로형 글 카드 목록을 바꾸지 않고 다시 씁니다.
- **고르기:** 한 번에 묶음 하나만 보입니다. 주소 `#묶음`이 가리키는 묶음(CSS `:target`), 없거나 안 맞으면 첫 묶음. JS 없이도 동작하고, JS는 지금 칩 표시만 합니다. `:has()`가 없는 브라우저는 첫 묶음을 늘 보여 줍니다.

### 검색 창
- **창:** `<dialog>`, 폭 min(560px, 100% - 32px), 위 12vh(모바일 16px), 흰 바탕, 12px 둥글기, 떠 있는 창 그림자. 뒤는 흐림.
- **입력 줄:** 높이 56px, 아래 1px 연선. 돋보기 SVG + 16px 입력(먹색, placeholder 보조 회색, 커서 숲 녹색, outline 없음) + "닫기" 버튼(1px 연선, 6px 둥글기, 본문 글꼴 12px/500, 읽는 이름 "검색 닫기"). 폰에는 ESC 키가 없어서 글자로 씁니다. ESC 키로도 닫힙니다.
- **결과:** 안쪽 12px 20px, 제목 16px/700 + 발췌 14px 한 줄 말줄임. 발췌는 일치한 곳 주변 160자(첫 일치 앞 16자쯤부터, 본문에 일치가 없으면 본문 앞 160자). hover(마우스)와 포커스에 회색 면. 일치 부분은 안개 녹색 면 + 숲 녹색 글자(2px 둥글기). 썸네일 없음.
- **빈 결과:** "'X'에 맞는 글이 없습니다." 아래에 태그 목록(`/tags/`)으로 가는 링크 한 줄(14px, 숲 녹색 + 밑줄). 결과가 없을 때만 보이고 Tab으로 들어갑니다.
- **알림:** 결과 수("검색 결과 N개")는 창 안의 숨김 알림 칸이 읽어 줍니다. 모달이 열리면 창 밖은 잠겨서(inert) 창 밖 알림은 안 들립니다.

## Do's and Don'ts

### Do:
- **Do** 헤더, 본문, 글 끝, 푸터를 모두 같은 715px 칸(`min(715px, 100% - 40px)`)에 넣으세요.
- **Do** 본문 링크에 늘 1px 밑줄(3px 띄움)을 두세요.
- **Do** 녹색 정보는 안개 녹색 면, 구조 정보는 회색 면으로 나누세요.
- **Do** 보조 글자는 보조 회색(#4E5968) 하나로 쓰세요. 눈금 회색은 코드 줄 번호만.
- **Do** 제목은 700, 줄간격 1.35, 자간 normal로 두세요.
- **Do** 새 화면(홈, 카테고리, 태그, 404)도 이 셸과 글 카드, 칩을 그대로 다시 쓰세요.
- **Do** 움직임은 0.2~0.25초로 짧게 두고, 동작 줄이기 설정을 따르세요.

### Don't:
- **Don't** 제목, 본문, 굵은 글씨, 코드 하이라이트, 헤더 메뉴와 아이콘에 녹색을 쓰지 마세요.
- **Don't** 흰 본문 사이에 어두운 코드 블록을 넣지 마세요.
- **Don't** 본문과 TOC를 한 덩어리로 묶어 본문을 왼쪽으로 밀지 마세요.
- **Don't** 음수 자간, 파란 포인트 색, 다크모드를 넣지 마세요.
- **Don't** 헤더에 반투명 판, 전체 폭 띠, 아래 선, 소셜·RSS 아이콘, 햄버거 메뉴를 넣지 마세요.
- **Don't** 흰 바탕 대비 4.5:1이 안 되는 회색 글자를 쓰지 마세요(코드 줄 번호만 예외).
- **Don't** 코드 창과 검색 창 말고 다른 곳에 그림자를 주지 마세요.
- **Don't** 오른쪽 TOC에 테두리 카드, 제목, 항목 구분선을 넣거나 글자색만으로 현재 위치를 표시하지 마세요(1400px 이하 접이식 목차의 흰 접는 카드와 "목차" 요약 줄은 예외).
- **Don't** 지금 보는 묶음 칩을 숲 녹색으로 채우지 마세요. 안개 녹색 면 그대로, 테두리와 굵기로만 표시합니다.
