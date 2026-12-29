---
header:
  teaser: /assets/images/posts/speech-bubble-performance-2.webp
  og_image_alt: "주황색 캐릭터들이 연결 단자 다섯 개를 모두 쓰고 기다리는 동안 파란색 DB는 잠들어 있다."

title: "메인 화면 응답이 4초를 넘겼을 때, 왜 파이프라이닝을 선택했을까?"
series: "학습 칭찬 기능의 설계와 성능 개선"
excerpt: "칭찬 기능을 추가한 뒤 부하 테스트에서 기존 메인 정보 조회가 수 초씩 늦어졌습니다. 같은 학생이 보낸 두 요청을 따라가며 원인을 찾고, 커넥션 다섯 개로 메인 화면 응답 시간을 줄이기 위해 파이프라이닝을 선택한 과정입니다."

categories:
  - Backend

tags:
  - Backend
  - Performance
  - Load Test
  - Database
  - Connection Pool
  - Pipelining

toc_label: "칭찬 기능 성능 개선 2편"
toc: true
toc_sticky: true

permalink: /backend/speech-bubble-performance-2/
date: 2026-12-13 12:00:00 +0900
last_modified_at: 2026-12-25

published: true
---

<link rel="stylesheet" href="/assets/css/speech-bubble-performance.css">

<script defer src="/assets/js/speech-bubble-performance.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

## 1. 칭찬 기능을 추가한 뒤 메인 화면 응답에 4초가 넘게 걸렸습니다
{: id="칭찬-기능을-추가한-뒤-메인-화면-응답에-4초가-넘게-걸렸습니다"}

수학 학습 서비스에서 학생이 메인 화면으로 돌아오면 캐릭터가 “벌써 절반이나 끝냈어요!” 하고 칭찬합니다. [1편](/backend/speech-bubble-design-1/)에서는 학생에게 어떤 칭찬을 건넬지 고르는 과정을 소개했습니다.

기존 **메인 정보 조회** API는 학생의 등급과 보상 내역 등을 불러옵니다. 칭찬을 고르고 다음 방문을 위해 선택 결과를 저장하는 작업은 새로 만든 **메인 진입** API가 담당합니다.

학생이 메인 화면에 들어오면 두 API가 함께 호출됩니다. 개발 PC에서 여러 학생이 한꺼번에 접속하는 상황을 재현했더니 로그인부터 메인 화면에 필요한 응답을 다 받기까지 4초 넘게 걸리는 경우가 생겼습니다. 그런데 먼저 응답한 쪽은 새로 추가한 메인 진입 API였습니다. **오히려 기존 메인 정보 조회 API의 응답을 가장 오래 기다려야 했습니다.**

<figure class="bp" markdown="0">
  <figcaption>학생 한 명이 메인 화면에 들어오면<small>두 요청의 예</small></figcaption>
  <svg width="0" height="0" aria-hidden="true" style="position:absolute" xmlns="http://www.w3.org/2000/svg">
  <symbol id="bp-child" viewBox="0 0 36 36">
    <path fill="currentColor" d="M3 34q1-11 15-11t15 11"/><circle fill="#ffdfba" cx="18" cy="15" r="12"/><path fill="#495057" d="M5 16Q3 2 18 2t13 14Q23 13 19 8Q14 15 5 16"/>
    <path stroke="#343a40" stroke-width="2.4" stroke-linecap="round" d="M13 17v.5m10-.5v.5"/><path fill="none" stroke="#a74834" stroke-linecap="round" d="M15 21q3 3 6 0"/>
  </symbol>
  <symbol id="bp-api" viewBox="0 0 36 36">
    <g fill="#e7f5ff" stroke="#228be6" stroke-width="1.6"><rect x="3" y="5" width="30" height="11" rx="3"/><rect x="3" y="20" width="30" height="11" rx="3"/></g><path d="M9 10h1m-1 15h1m10-15h7m-7 15h7" stroke="#1971c2" stroke-width="2.5" stroke-linecap="round"/>
  </symbol>
  <symbol id="bp-db" viewBox="0 0 36 36">
    <g fill="#f3f0ff" stroke="#845ef7" stroke-width="1.6"><path d="M5 8v20c0 7 26 7 26 0V8"/><ellipse cx="18" cy="8" rx="13" ry="5"/><path d="M5 18c0 7 26 7 26 0"/></g>
  </symbol>
</svg>
  <div class="bp-home">
    <div class="bp-entry"><span class="bp-chick" aria-hidden="true"></span><b>벌써 절반이나 끝냈어요!</b></div>
    <div class="info"><span>내 등급</span><span>★ 모은 별 조각</span></div>
  </div>
  <div class="bp-line bp-entry"><b>메인 진입</b><span>칭찬 선택·저장</span><div class="bp-track"><i style="left:0%;right:54%"></i></div></div>
  <div class="bp-line info"><b>메인 정보 조회</b><span>등급·보상 조회</span><div class="bp-track"><i style="left:0%;right:0%"></i></div></div>
  <div class="bp-brace" style="margin-left:46%">칭찬을 고른 뒤 등급과 보상을 기다린 시간</div>
</figure>

### 개발 PC에서 DB 응답에 1ms의 지연을 추가한 이유
{: id="부하-테스트는-어떤-환경에서-진행했을까"}

학생 대신 요청을 보내는 부하 테스트 도구 k6와 API 서버는 macOS에서 직접 실행했습니다. 같은 개발 PC에서 MariaDB만 Docker 컨테이너로 실행했습니다.

<figure class="bp" markdown="0">
  <figcaption>API 서버와 DB 사이의 거리<small>통신 구조</small></figcaption>
  <div class="bp-network">
    <b>개발 PC 한 대</b>
    <div class="bp-net"><span>k6</span><i>HTTP →</i><span><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-api"/></svg>API 서버</span><i>SQL →<br>← 결과</i><span><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-db"/></svg>MariaDB<small>Docker</small></span></div>
    <b>운영 환경</b>
    <div class="bp-net"><span><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-api"/></svg>API 서버</span><i>네트워크<br>⇄</i><span><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-db"/></svg>DB 서버</span></div>
  </div>
  <div class="bp-note">운영 환경에서는 쿼리와 결과가 서로 다른 장비 사이를 오갑니다.</div>
</figure>

| 항목 | 테스트 환경 |
|---|---|
| 개발 PC | macOS, Apple M4(CPU 10코어), 전체 메모리 16GB |
| API 서버 | Node.js 프로세스 1개, DB 커넥션 최대 5개 |
| Docker 가상 머신 | 가상 CPU 4개, 메모리 10GiB |
| 데이터베이스 | MariaDB 10.11.7, InnoDB 버퍼 풀 4GiB |

운영 환경에서는 API 서버와 DB가 서로 다른 장비에서 실행됩니다. 같은 PC에서 테스트하면 쿼리를 보내고 결과를 받는 데 드는 통신 시간을 과소평가할 수 있습니다.

앞선 응답을 받아야 다음 쿼리를 보낼 수 있다면 **응답을 기다리는 시간이 쿼리마다 누적됩니다.** 예를 들어 한 번의 왕복에 1ms가 더 걸리면 쿼리 10개를 차례로 실행할 때는 10ms를 더 기다리게 됩니다.

운영 환경의 실제 왕복 시간은 측정하지 못했습니다. 짧은 지연이 반복되는 상황을 재현하기 위해 DB가 API 서버로 데이터를 보낼 때 1ms의 지연을 추가했습니다.

<figure class="bp" markdown="0">
  <figcaption>응답을 기다릴 때마다 더해지는 시간<small>순차 전송 예시</small></figcaption>
  <div class="bp-wire"><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-api"/></svg> API 서버 <span>쿼리 전송 →<br><b>← 결과 반환에 1ms 추가</b></span> DB <svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-db"/></svg></div>
  <div class="bp-delay"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i><i>10</i></div>
  <div class="bp-center">왕복 10번 × 추가 지연 1ms = <b class="wait">10ms</b></div>
  <div class="bp-note">앞선 응답을 받은 뒤 다음 쿼리를 보낸다고 가정했습니다. 1ms는 운영 환경의 실측값이 아닙니다.</div>
</figure>

### 여러 학생이 동시에 학습하는 상황을 어떻게 재현했을까?
{: id="부하-테스트는-어떻게-진행했을까"}

k6로 60초 동안 매초 42명씩 가상 학생이 새로 접속하도록 했습니다. 로그인한 학생 중 일부는 메인 화면만 보고 나갔고, 나머지는 문제를 풀고 답을 저장한 뒤 메인 화면으로 돌아왔습니다. 짧은 시간에 부하를 높이려고 문제를 읽고 푸는 시간은 생략했습니다.

60초가 지나면 새로운 학생의 접속만 중단하고, 이미 접속한 학생은 마지막 요청의 응답을 받을 때까지 시간을 쟀습니다.

<figure class="bp" markdown="0">
  <figcaption>한 학생이 문제를 풀 때 다른 학생은 로그인합니다<small>접속 예시</small></figcaption>
  <div class="bp-students">
    <b class="info"><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-child"/></svg>A</b><span data-at="1">로그인</span><span data-at="2">메인</span><span class="problem" data-at="3">문제</span><span class="problem" data-at="4">저장</span><span data-at="5">복귀</span>
    <b class="bp-entry"><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-child"/></svg>B</b><span style="grid-column:3" data-at="2">로그인</span><span data-at="3">메인</span><span class="neutral" data-at="4">종료</span><i></i>
    <b class="problem"><svg aria-hidden="true" class="bp-icon" viewBox="0 0 36 36"><use href="#bp-child"/></svg>C</b><span style="grid-column:4" data-at="3">로그인</span><span data-at="4">메인</span><span class="problem" data-at="5">문제</span>
  </div>
  <div class="bp-axis"><span>먼저 접속</span><span>시간 흐름 →</span></div>
  <ol class="bp-steps">
    <li>학생 A가 로그인합니다.</li>
    <li>A가 메인 화면에 들어갈 때 B가 로그인합니다.</li>
    <li>A가 문제를 불러올 때 C가 로그인합니다.</li>
    <li>A가 답을 저장하는 동안 B는 메인 화면만 보고 나갑니다.</li>
    <li>A가 메인 화면으로 돌아올 때 C는 문제를 불러옵니다.</li>
  </ol>
  <div class="bp-note">초당 42명씩 60초 동안 접속했습니다. 60초가 지나도 진행 중인 요청은 끝까지 추적했습니다.</div>
</figure>

### 칭찬 기능을 추가하자 얼마나 느려졌을까?
{: id="칭찬-기능을-추가하자-얼마나-느려졌을까"}

칭찬 기능을 추가하면서 학생이 메인 화면을 얼마나 더 기다리게 됐는지 궁금했습니다. 그래서 칭찬 기능을 추가하기 전과 후로 나누어 로그인부터 메인 화면에 필요한 응답을 모두 받기까지 걸린 시간을 비교했습니다.

그중에서도 가장 늦게 응답했던 메인 정보 조회 API가 칭찬 기능을 추가하기 전에도 느렸는지 확인하기 위해 이 API의 응답 시간도 따로 비교했습니다.

- **메인 화면 응답 시간** — 자동 로그인을 시작한 시점부터 메인 화면에 필요한 모든 API의 응답을 받을 때까지 걸린 시간입니다. 화면을 그리는 시간은 제외했습니다.
- **메인 정보 조회 API 응답 시간** — 로그인 직후와 학습을 마치고 메인 화면으로 돌아왔을 때 호출되는 메인 정보 조회 API의 응답 시간입니다.

<figure class="bp" markdown="0">
  <figcaption>두 응답 시간은 어디서부터 어디까지 잴까?<small>측정 범위</small></figcaption>
  <div class="bp-measure">
    <span>로그인<small>출석 갱신</small></span><span>메인 진입<small>칭찬 선택</small></span><span>답안 저장<small>칭찬할 일 기록</small></span><span>메인 복귀<small>칭찬 선택</small></span>
    <b class="bp-entry">로그인부터 첫 화면의 마지막 응답까지</b>
    <b class="info">정보 조회</b><b class="info">정보 조회</b>
  </div>
</figure>

칭찬 기능을 추가한 버전에서는 로그인할 때 출석 상태를 갱신하고, 학습 결과를 저장할 때 칭찬할 만한 일을 기록하는 작업도 함께 실행했습니다.

칭찬 기능의 유무에 따른 차이를 확인하려면 학생들의 학습 상황도 같아야 했습니다. 그래서 매번 테스트를 시작하기 전에 DB를 같은 상태로 되돌리고, 같은 학생에게 같은 문제를 배정했습니다.

평균 응답 시간만 보면 일부 학생이 몇 초씩 기다리는 상황을 놓칠 수 있습니다. 그래서 응답이 늦은 경우에도 대기 시간이 얼마나 늘었는지 확인하려고 **p95**를 비교했습니다.

응답 시간을 짧은 순서대로 나열했을 때 95% 지점에 있는 값이 p95입니다. 예를 들어 메인 화면 응답 시간의 p95가 4초라면 학생 100명 중 약 5명은 메인 화면에 필요한 응답을 모두 받기까지 4초 이상 기다렸다는 뜻입니다.

한 번의 측정 결과에만 의존하지 않도록 같은 조건에서 테스트를 반복하고, 회차마다 두 응답 시간의 p95를 각각 구했습니다. 메인 정보 조회 API는 로그인 직후와 학습을 마치고 돌아왔을 때의 응답 시간을 한데 모아 계산했습니다. 그래프에는 각 회차에서 구한 p95 중 가장 작은 값과 가장 큰 값을 표시했습니다.

<figure class="bp bp-ranges" markdown="0">
  <figcaption>1~3회차의 응답 시간 p95<small>실측 · 초당 42명 · 60초</small></figcaption>
  <div class="bp-range"><b>로그인부터 메인 화면까지</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>55~76ms</span><div class="bp-track"><i style="left:0.9167%;right:98.733%"></i></div></div>
    <div class="bp-line info"><b>칭찬 도입 후</b><span>4,260~5,306ms</span><div class="bp-track"><i style="left:71%;right:11.5667%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-range"><b>메인 정보 조회</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>39~55ms</span><div class="bp-track"><i style="left:0.65%;right:99.083%"></i></div></div>
    <div class="bp-line info"><b>칭찬 도입 후</b><span>3,133~3,950ms</span><div class="bp-track"><i style="left:52.22%;right:34.1667%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-note">각 선의 양 끝은 세 회차에서 얻은 p95의 최솟값과 최댓값입니다.</div>
</figure>

<figure class="bp" markdown="0">
  <figcaption>세 번의 p95가 하나의 범위가 되기까지<small>읽는 법</small></figcaption>
  <div class="bp-center">① 한 회차의 응답을 빠른 순서로 정렬합니다.</div>
  <div class="bp-percent"><i>② 95% 지점이 p95</i></div>
  <div class="bp-axis"><span>빠른 응답</span><span>느린 응답</span></div>
  <div class="bp-center">③ 같은 방법으로 각 회차의 p95를 구합니다.</div>
  <div class="bp-four"><span>1회<b>4,260ms</b></span><span>2회<b>5,306ms</b></span><span>3회<b>5,251ms</b></span></div>
  <div class="bp-order">④ 첫 화면 응답 p95의 최솟값과 최댓값<br><b class="info">4,260~5,306ms</b></div>
</figure>

칭찬 기능을 추가하기 전에는 메인 화면 응답 p95가 100ms 이내였는데, **기능을 추가하자 세 번 모두 4초를 넘겼습니다.**

기존 메인 정보 조회 API의 응답 p95도 39~55ms에서 3,133~3,950ms로 늘었습니다.

칭찬을 고르고 저장하는 작업은 별도의 API로 분리했는데, 왜 기존 API의 응답까지 느려졌을까요?

## 2. 커넥션을 쓰는 시간보다 기다리는 시간이 길었습니다
{: id="커넥션을-쓰는-시간보다-기다리는-시간이-길었습니다"}

원인을 찾기 위해 앞서 부하 테스트의 접속 규모를 정하는 과정에서 수집한 기록을 다시 살펴봤습니다.

처음에는 초당 64명씩 접속을 시도했습니다. 당시에는 부하 테스트 도구가 예정된 접속을 모두 시작하지 못해 도입 전후 비교에는 초당 42명 조건을 사용했습니다. 다만 초당 64명씩 접속을 시도했을 때 수집한 기록에서 한 가지 특징을 발견했습니다.

학생이 로그인하거나 공부를 마치고 메인 화면으로 돌아오면 공지, 프로그램 목록, 메인 진입, 메인 정보 조회 요청이 거의 동시에 출발합니다. 그런데 **거의 모든 경우에 메인 정보 조회가 가장 늦게 응답했습니다.**

실제로 한 학생이 공부를 마치고 메인 화면으로 돌아왔을 때 네 요청의 응답 시간을 살펴보겠습니다.

<figure class="bp" markdown="0">
  <figcaption>함께 보낸 네 요청의 응답 시간<small>실측 · 초당 64명 시도 · 60초</small></figcaption>
  <div class="bp-line neutral"><b>공지</b><span>1,933ms</span><div class="bp-track"><i style="left:0%;right:67.794%"></i></div></div>
  <div class="bp-line neutral"><b>프로그램 목록</b><span>1,936ms</span><div class="bp-track"><i style="left:0%;right:67.744%"></i></div></div>
  <div class="bp-line bp-entry"><b>메인 진입</b><span>1,941ms</span><div class="bp-track"><i style="left:0%;right:67.661%"></i></div></div>
  <div class="bp-line info"><b>메인 정보 조회</b><span>6,002ms</span><div class="bp-track"><i style="left:0%;right:0%"></i></div></div>
  <div class="bp-brace" style="margin-left:32.34%">메인 진입 응답 후 약 4초 더 대기</div>
  <div class="bp-note">메인 정보 조회에 6초 이상 걸린 요청 중 가장 먼저 시작한 사례입니다. 네 요청은 1ms 안에 출발했고 각 막대는 요청별 소요 시간입니다.</div>
</figure>

메인 진입은 약 2초 만에 끝났는데, 메인 정보를 받기까지는 4초를 더 기다려야 했습니다.

두 API는 같은 DB를 씁니다. API 서버는 DB와 통신할 연결을 미리 열어 두고 여러 요청이 빌려 쓰게 합니다. 이 연결을 **커넥션**, 커넥션을 빌려주고 돌려받는 곳을 **커넥션 풀**이라고 합니다. 실험에서는 이 풀에 커넥션이 다섯 개 있었습니다.

다섯 개가 모두 사용 중이면 다음 요청은 첫 쿼리를 보내기도 전에 기다립니다. 누군가 커넥션을 몇 초씩 쓰고 있는지 확인하려고 서버가 커넥션을 요청한 시각과 받은 시각, 반납한 시각을 따로 기록했습니다.

<figure class="bp" markdown="0">
  <figcaption>커넥션 다섯 개를 빌려 쓰는 과정<small>동작 예시</small></figcaption>
  <div class="bp-queue-flow">
    <div>
      <b>① A, B, C가 하나씩 빌리면 두 자리가 남습니다.</b>
      <div class="bp-slots"><span>A</span><span>B</span><span>C</span><span class="neutral">빈칸</span><span class="neutral">빈칸</span></div>
      <div class="bp-queueing">대기 없음</div>
    </div>
    <div>
      <b>② D와 E가 남은 두 자리를 채우면 F와 G는 기다립니다.</b>
      <div class="bp-slots"><span>A</span><span>B</span><span>C</span><span>D</span><span>E</span></div>
      <div class="bp-queueing">2건 대기 · F G</div>
    </div>
    <div>
      <b>③ A가 반납한 자리를 F가 빌리고, 새 요청 세 건이 도착합니다.</b>
      <div class="bp-slots"><span>F</span><span>B</span><span>C</span><span>D</span><span>E</span></div>
      <div class="bp-queueing">4건 대기 · G H I J</div>
    </div>
    <div>
      <b>④ B와 C가 반납해도 새 요청이 세 건 더 들어와 줄이 길어집니다.</b>
      <div class="bp-slots"><span>F</span><span>G</span><span>H</span><span>D</span><span>E</span></div>
      <div class="bp-queueing">5건 대기 · I J K L M</div>
    </div>
  </div>
</figure>

이 실험에서 모든 API의 기록을 모아 보니 커넥션을 한 번 빌려 쓴 시간은 p95 기준 약 4ms였고, 가장 긴 경우도 29ms가 채 되지 않았습니다. 그런데 **커넥션을 빌리기까지 기다린 시간은 p95 기준 약 2초에 달했습니다.**

커넥션을 금방 반납해도 새로 빌리려는 요청이 더 빠르게 들어왔습니다. 부하 테스트를 시작한 지 5초 만에 389건의 요청이 커넥션을 기다리고 있었습니다.

<figure class="bp" markdown="0">
  <figcaption>대기열이 길어지는 동안 점유 시간은 어땠을까?<small>실측 · 초당 64명 시도</small></figcaption>
  <div id="bp-queue" hidden>
    <div class="bp-plots" tabindex="0" role="slider" aria-label="측정 구간" aria-valuemin="1"></div>
    <div class="bp-axis">선택한 구간 <b></b></div>
  </div>
  <div class="bp-samples">
    <span>구간</span><b>0~5초</b><b>25~30초</b>
    <span>종료 직전 대기</span><b>389건</b><b>1,616건</b>
    <span>대기 p95</span><b class="wait">404ms</b><b class="wait">1,943ms</b>
    <span>점유 p95</span><b>4.01ms</b><b>3.96ms</b>
  </div>
  <div class="bp-note">60초에 새 접속을 중단했습니다. 건수는 각 구간이 끝나기 직전의 값이고, 두 p95는 그 구간에 커넥션을 요청한 건을 기준으로 계산했습니다.</div>
</figure>

처음 5초와 25~30초 구간을 비교해 보니 커넥션을 빌려 쓴 시간의 p95는 약 4ms로 비슷했습니다. 그사이 **빌리기까지 기다린 시간의 p95는 약 0.4초에서 1.9초로 늘었습니다.**

### 커넥션 다섯 개를 모두 사용 중인데 DB는 무엇을 하고 있었을까?
{: id="db가-처리할-수-있는-한계에-도달한-걸까"}

커넥션을 기다리는 요청이 계속 쌓여서 DB가 쿼리를 처리하느라 얼마나 바빴는지도 확인했습니다. 메인 정보 조회에 6초가 걸린 사례가 나온 실험에서 Docker 가상 머신의 CPU는 네 개였고, MariaDB 컨테이너의 평균 CPU 사용량은 한 코어에도 미치지 않았습니다.

같은 60초 동안 API 서버와 DB에서 약 0.1초 간격으로 커넥션 상태를 확인했습니다.

<figure class="bp" markdown="0">
  <figcaption>같은 시간에 두 곳에서 관측한 커넥션<small>실측 · 60초 평균</small></figcaption>
  <div class="bp-line neutral"><b>API 서버가 빌린 수</b><span>5개</span><div class="bp-track"><i style="left:0%;right:0%"></i></div></div>
  <div class="bp-line neutral"><b>DB가 명령을 처리 중인 수</b><span>0.72개</span><div class="bp-track"><i style="left:0%;right:85.6%"></i></div></div>
  <div class="bp-note">약 0.1초 간격으로 관측한 결과입니다. 두 막대 모두 오른쪽 끝이 5개입니다.</div>
</figure>

**API 서버에서는 확인할 때마다 다섯 개를 모두 빌려 쓰고 있었는데, DB에서 명령을 처리 중인 커넥션은 평균 한 개도 되지 않았습니다.** 이 수치만으로 DB 내부에서 생긴 지연까지 모두 배제할 수는 없습니다.

예를 들어 쿼리를 하나씩 차례로 보내는 경우, DB가 결과를 전송한 뒤에도 API 서버는 그 응답을 받아야 다음 쿼리를 보낼 수 있습니다. 이때 DB에서는 해당 커넥션이 다음 명령을 기다리는 상태(`Sleep`)로 보이지만, 다른 요청은 아직 이 커넥션을 빌릴 수 없습니다.

<figure class="bp" markdown="0">
  <figcaption>DB가 다음 명령을 기다릴 때도 커넥션은 사용 중입니다<small>순차 전송 예시</small></figcaption>
  <div class="bp-sleep">
    <b>API 서버</b><span>획득</span><span class="wait" data-at="2">첫 응답 대기</span><span data-at="3">반납</span>
    <div class="bp-held">한 요청이 계속 점유</div>
    <b>DB</b><span data-at="1">실행</span><span class="neutral" data-at="2">Sleep</span><span data-at="3">실행</span>
    <b>다른 요청</b><div class="bp-held wait">반납할 때까지 대기</div>
  </div>
  <ol class="bp-steps">
    <li>API 서버가 커넥션을 빌려 첫 쿼리를 보냅니다.</li>
    <li>DB는 결과를 보내고 다음 명령을 기다립니다. 다른 요청은 아직 이 커넥션을 쓸 수 없습니다.</li>
    <li>API 서버가 다음 쿼리의 결과까지 받은 뒤 커넥션을 반납합니다.</li>
  </ol>
</figure>

커넥션을 빌리기까지 기다리는 시간이 길어지면서 API의 응답도 늦어지고 있었습니다.

그런데 한 가지 의문이 남았습니다. 메인 진입과 메인 정보 조회는 같은 커넥션 풀을 사용합니다. 두 API 모두 커넥션을 기다려야 했다면, 왜 메인 정보 조회는 메인 진입보다 4초나 더 걸렸을까요?

두 API가 커넥션을 사용하는 방식에 차이가 있는지 코드를 살펴봤습니다.

## 3. 메인 정보 조회는 왜 커넥션을 두 번 더 기다렸을까?
{: id="메인-정보-조회가-두-번-더-기다린-이유"}

두 API는 학생 인증을 마친 뒤부터 커넥션을 사용하는 방식이 달랐습니다.

메인 진입 API는 학생의 학습 기록을 조회하고, 칭찬을 고르고, 그 결과를 저장하는 작업을 하나의 트랜잭션으로 처리합니다. **트랜잭션을 시작할 때 빌린 커넥션 하나를 모든 작업이 끝날 때까지 사용합니다.**

반면 메인 정보 조회 API는 **쿼리를 실행할 때마다 커넥션을 새로 빌립니다.**

<figure class="bp" markdown="0">
  <figcaption>인증 이후 두 요청이 커넥션을 쓰는 방식<small>개선 전</small></figcaption>
  <div class="bp-band bp-entry"><b>메인 진입 · 트랜잭션 한 번</b>
    <div class="bp-route">학습 기록<i aria-hidden="true">→</i>칭찬 선택<i aria-hidden="true">→</i>결과 저장</div>
    <span class="bp-pins bp-entry" role="img" aria-label="대여 1회"><i></i></span> 획득부터 반납까지 하나를 유지
  </div>
  <div class="bp-band info"><b>메인 정보 조회 · 단계마다 다시 대여 (총 6회)</b>
    <div class="bp-counts"><span>① 학생·보상<span class="bp-pins info" role="img" aria-label="대여 3회"><i></i><i></i><i></i></span></span><span>② 보상 내역<span class="bp-pins info" role="img" aria-label="대여 1회"><i></i></span></span><span>③ 목표 안내<span class="bp-pins info" role="img" aria-label="대여 2회"><i></i><i></i></span></span></div>
  </div>
  <div class="bp-note">점 하나는 커넥션 대여 한 번입니다. 실험의 학생들은 모두 학습 목표를 정하기 전이었습니다.</div>
</figure>

메인 정보 조회 API가 실제로 몇 번이나 커넥션을 빌리는지 코드를 살펴보겠습니다.

```ts
// ① 학생 정보와 보상 정보 조회
const [student, stars, since] = await Promise.all([
  readStudent(),
  readStars(),
  readRewardNoticeTime(),
]);

// ② 보상 내역 조회
const rewards = await readRewardsSince(since);

// ③ 목표 설정 안내 여부 판단
if (student.dailyGoal === 0) {
  const [firstReport, today] = await Promise.all([
    readFirstReport(),
    readStudyTimeToday(),
  ]);
}
```

**① 학생 정보와 보상 정보 조회**

학생 정보, 미확인 별자리, 보상 기준 시각은 서로의 조회 결과에 의존하지 않아 `Promise.all`로 함께 조회했습니다.

이때 세 함수가 각자 커넥션을 하나씩 요청합니다. 한 함수가 먼저 조회를 마치더라도 나머지 두 함수의 조회가 끝나야 다음 단계로 넘어갈 수 있습니다.

**② 보상 내역 조회**

①에서 가져온 보상 기준 시각을 이용해 학생에게 새로 알려 줄 보상 내역을 조회합니다.

**③ 목표 설정 안내 여부 판단**

아직 학습 목표를 정하지 않은 학생에게 목표 설정을 안내할지 판단하려고 첫 학습 리포트와 오늘 공부한 시간을 함께 조회합니다. 실험에 쓴 학생은 모두 목표를 정하기 전이라 여기서 다시 커넥션 두 개를 요청했습니다.

<figure class="bp" markdown="0">
  <figcaption>먼저 받아야 하는 값은 무엇일까?<small>조회에 필요한 데이터</small></figcaption>
  <div class="bp-tree">
    <b>학생 번호</b>
    <div><b>① 학생 정보</b><span>목표가 없다면</span><strong>③ 첫 리포트<br>오늘 공부한 시간</strong></div>
    <div><b>① 미확인 별자리</b></div>
    <div><b>① 보상 기준 시각</b><span>이 시각 이후의</span><strong>② 보상 내역</strong></div>
  </div>
  <div class="bp-note">①의 세 조회는 함께 시작할 수 있습니다. ②는 기준 시각이 필요하고 ③은 학생 정보에 따라 실행 여부가 달라집니다.</div>
</figure>

메인 정보 조회는 학생 정보와 보상 정보를 조회할 때 커넥션 세 개를, 목표 설정 안내 여부를 판단할 때는 두 개를 동시에 요청합니다.

이미 커넥션을 기다리는 요청이 수백 건씩 쌓여 있는 상황이라면, 이 두 단계에서 각각 커넥션을 기다리느라 응답이 늦어진 건 아닐까요?

메인 정보 조회에 걸린 6초 중 실제로 커넥션을 기다리는 데 얼마나 많은 시간을 썼을까요?

기존에는 API 응답 시간과 커넥션 대기 시간을 각각 기록하고 있었습니다. 하지만 여러 학생의 요청이 동시에 처리되다 보니, 어떤 커넥션 대기 기록이 해당 학생의 메인 정보 조회에서 발생한 것인지 구분할 수 없었습니다.

그래서 API 요청마다 고유한 번호를 부여하고, 커넥션을 요청할 때도 같은 번호와 조회 이름을 함께 기록하도록 변경했습니다.

이후 부하 테스트를 다시 진행해 같은 학생이 보낸 메인 진입과 메인 정보 조회 요청을 비교했습니다.

<figure class="bp bp-trace" markdown="0" data-times="0 918 1873.66 2777">
  <figcaption>같은 학생의 두 요청에 기록된 긴 대기<small>별도 추적 · 초당 64명 · 10초</small></figcaption>
  <div class="bp-traces">
    <b class="bp-entry">메인 진입</b>
    <div class="bp-line wait"><b>인증</b><span>906ms 대기</span><div class="bp-track"><i style="left:0.01837%;right:67.352%"></i></div></div>
    <div class="bp-end bp-entry" data-at="2">918ms 응답 완료</div>
    <b class="info">메인 정보 조회</b>
    <div class="bp-line wait"><b>인증</b><span>905ms 대기</span><div class="bp-track"><i style="left:0.01116%;right:67.409%"></i></div></div>
    <div class="bp-line wait"><b>① 미확인 별자리</b><span>963ms 대기</span><div class="bp-track"><i style="left:32.71%;right:32.615%"></i></div></div>
    <div class="bp-line wait"><b>① 보상 기준 시각</b><span>965ms 대기</span><div class="bp-track"><i style="left:32.71%;right:32.529%"></i></div></div>
    <small>② 보상 내역은 대기가 짧아 막대 생략</small>
    <div class="bp-line wait"><b>③ 오늘 공부한 시간</b><span>898ms 대기</span><div class="bp-track"><i style="left:67.56%;right:0.088585%"></i></div></div>
    <div class="bp-end info" data-at="4">2,777ms 응답 완료</div>
    <div class="bp-axis"><span>시작</span><span style="left:36%">1초</span><span style="left:72%">2초</span><span>2.777초</span></div>
  </div>
  <div class="bp-sum" data-at="4"><div>①과 ③의 대기<b>965 + 898 = 1,863ms</b></div><div>두 응답의 도착 차이<b>2,777 − 918 = 1,859ms</b></div></div>
  <ol class="bp-steps">
    <li>같은 학생의 두 요청이 거의 동시에 출발합니다.</li>
    <li>두 요청 모두 인증에서 약 0.9초 기다린 뒤 메인 진입이 먼저 끝납니다.</li>
    <li>별자리와 기준 시각 조회가 함께 기다렸으므로 965ms만 셉니다.</li>
    <li>목표 안내에서 898ms를 더 기다립니다. 두 응답은 약 1.86초 차이로 도착합니다.</li>
  </ol>
  <div class="bp-note">주황색은 커넥션 대기입니다.<br>앞선 실험에서 예정된 접속을 모두 시작할 수 있었던 처음 10초에 맞춰 초당 64명씩 10초 동안 접속했습니다. 첫 번째 회차에서 메인 정보 조회가 가장 오래 걸린 사례입니다.</div>
</figure>

두 요청 모두 인증 과정에서 커넥션을 약 0.9초 동안 기다렸습니다. 그런데 인증을 마친 뒤 메인 진입은 커넥션을 거의 기다리지 않았지만, 메인 정보 조회는 앞서 예상했던 두 단계에서 커넥션을 추가로 기다렸습니다.

두 단계에서 커넥션을 기다린 시간은 총 1,863ms였습니다. 두 API의 응답 시간 차이인 1,859ms와 거의 일치했습니다.

그렇다면 다른 학생들이 메인 정보를 더 오래 기다린 이유도 같았을까요?

이를 확인하기 위해 초당 6명과 64명이 접속하는 상황을 각각 재현하고, 학생마다 함께 출발한 메인 진입과 메인 정보 조회 요청을 비교했습니다.

메인 정보 조회가 더 늦게 응답했을 때, 앞서 확인한 두 단계에서 커넥션을 기다린 시간으로 두 API의 응답 시간 차이를 절반 이상 설명할 수 있는 경우를 살펴봤습니다.

초당 6명이 접속할 때는 이런 경우가 한 건도 없었습니다. 하지만 초당 64명이 접속하자 전체 4,736건의 메인 화면 진입 중 4,690건에서 같은 현상이 나타났습니다.

<figure class="bp" markdown="0">
  <figcaption>접속하는 학생이 많아지면 두 차례의 커넥션 대기도 자주 발생할까?<small>별도 추적 · 조건별 10초씩 네 회차</small></figcaption>
  <div class="bp-line neutral"><b>초당 6명</b><span>0%</span><div class="bp-track"><i style="left:0%;right:100%"></i></div></div>
  <div class="bp-line wait"><b>초당 64명</b><span>약 99%</span><div class="bp-track"><i style="left:0%;right:0.97%"></i></div></div>
  <div class="bp-note">각 단계에서 마지막으로 커넥션을 반납한 조회의 대기 시간을 쟀습니다. 메인 정보 조회가 더 늦게 응답하고, 두 대기가 각각 10ms 이상이며 그 합이 두 API의 응답 시간 차이의 절반 이상인 경우를 셌습니다. 비율은 전체 메인 화면 진입을 기준으로 계산했습니다.</div>
</figure>

**여러 학생이 한꺼번에 접속하자 커넥션을 여러 개씩 요청하는 기존 조회 방식이 메인 정보 조회의 응답을 늦추는 주요 원인으로 드러났습니다.**

## 4. 커넥션 풀을 늘리지 않고 대기 시간을 줄일 수 있을까?
{: id="커넥션을-늘리기-전에-코드를-개선할-수는-없을까"}

커넥션 풀의 크기를 늘리면 더 많은 요청이 동시에 커넥션을 빌릴 수 있습니다. 저는 그 전에 **지금 코드에서 한 번에 빌리는 커넥션 수와 빌려 쓰는 시간을 줄일 수 있을지** 먼저 살펴보고 싶었습니다.

메인 정보 조회에서는 학생 정보와 미확인 별자리, 보상 기준 시각을 한꺼번에 조회하려고 커넥션을 세 개씩 요청했습니다. 한 학생이 세 개를 모두 빌리면 다른 학생들이 쓸 수 있는 커넥션은 두 개만 남습니다. 풀 크기를 다섯 개로 유지하면서 이 세 가지 정보를 커넥션 하나로 조회할 수는 없을까요?

<figure class="bp" markdown="0">
  <figcaption>한 학생이 세 조회를 시작하는 순간<small>커넥션 5개</small></figcaption>
  <div class="bp-pair">
    <div><b>각자 빌리면</b><div class="bp-slots"><span class="info">A</span><span class="info">A</span><span class="info">A</span><span class="neutral">빈칸</span><span class="neutral">빈칸</span></div>2개 남음</div>
    <div><b>하나로 묶으면</b><div class="bp-slots"><span class="info">A</span><span class="neutral">빈칸</span><span class="neutral">빈칸</span><span class="neutral">빈칸</span><span class="neutral">빈칸</span></div>4개 남음</div>
  </div>
  <div class="bp-note">학생 A만 커넥션을 빌리는 순간을 비교했습니다.</div>
</figure>

### 커넥션 하나로 여러 쿼리를 실행하려면?
{: id="커넥션-하나로-세-가지-정보를-조회하는-방법"}

`JOIN`이나 서브쿼리로 세 쿼리를 하나로 합치면 커넥션을 한 번만 빌리고 DB와도 한 번만 통신하면 됩니다. 다만 이렇게 하려면 기존 SQL을 다시 작성하고, 세 조회의 결과를 따로 받던 코드도 한 번에 받아 처리하도록 바꿔야 합니다.

<figure class="bp" markdown="0">
  <figcaption>세 조회를 각각 보낼 때와 SQL로 합칠 때<small>동작 비교</small></figcaption>
  <div class="bp-pair">
    <div class="bp-band info"><b>기존 병렬 · 커넥션 3개</b>
      <div class="bp-route"><span>학생 정보</span><span>별자리</span><span>기준 시각</span></div>
      <span class="bp-pins" role="img" aria-label="각각 한 개씩 대여"><i></i><i></i><i></i></span>
      <div>각자 커넥션을 얻는 대로 전송</div>
    </div>
    <div class="bp-band bp-entry"><b>SQL 통합 · 커넥션 1개</b>
      <div class="bp-route" style="justify-content:center">학생 정보 + 별자리 + 기준 시각</div>
      <span class="bp-pins" role="img" aria-label="한 개 대여"><i></i></span>
      <div>한 번에 전송하고 결과도 함께 처리</div>
    </div>
  </div>
</figure>

기존 SQL을 그대로 쓰려면 커넥션 하나를 빌려 세 쿼리를 차례로 실행하는 방법도 있습니다. 학생 정보를 받은 뒤 미확인 별자리를 조회하고, 그 응답을 받은 뒤 보상 기준 시각을 조회하는 식입니다. 이렇게 매번 응답을 기다리면 DB와 통신하는 시간이 쿼리마다 누적됩니다. 그동안 다른 요청은 이 커넥션을 빌릴 수 없습니다.

그런데 세 쿼리를 실행할 때마다 앞선 쿼리의 응답을 기다려야 할 이유가 있을까요?

학생 정보와 미확인 별자리, 보상 기준 시각은 모두 학생 번호만 있으면 조회할 수 있습니다. 미확인 별자리를 조회하기 위해 학생 정보 조회 결과를 기다릴 필요가 없는 겁니다.

그렇다면 **커넥션 하나를 사용하면서도 앞선 쿼리의 응답을 기다리지 않고 세 쿼리를 연달아 보낼 수는 없을까요?**

### 왜 파이프라이닝을 선택했을까?
{: id="왜-파이프라이닝을-선택했을까"}

이 프로젝트에서 쓰는 MariaDB 커넥터는 [SQL 파이프라이닝](https://mariadb.com/docs/connectors/mariadb-connector-nodejs/connector-nodejs-pipelining)을 지원합니다. API 서버는 한 커넥션으로 학생 정보 조회를 보내고, 응답이 오기 전에 미확인 별자리와 보상 기준 시각 조회까지 이어 보낼 수 있습니다. DB는 받은 순서대로 실행합니다.

<figure class="bp" markdown="0">
  <figcaption>세 쿼리는 언제 DB로 출발할까?<small>동작 비교</small></figcaption>
  <div class="bp-packets">
    <div><b>순차 전송</b>
      <div class="bp-axis"><span>API</span><span>DB</span></div>
      <div class="bp-ladder">
        <div data-at="1"><b>A 전송</b></div>
        <div data-at="3" class="bp-back" style="grid-row:4"><b>A 결과</b></div>
        <div data-at="3" style="grid-row:5;--delay:.4s"><b>B 전송</b></div>
        <div data-at="4" class="bp-back" style="grid-row:7;--delay:.8s"><b>B 결과</b></div>
        <div data-at="4" style="grid-row:8;--delay:1.2s"><b>C 전송</b></div>
        <div data-at="5" class="bp-back" style="grid-row:9"><b>C 결과</b></div>
      </div>
    </div>
    <div><b>파이프라이닝</b>
      <div class="bp-axis"><span>API</span><span>DB</span></div>
      <div class="bp-ladder">
        <div data-at="1"><b>A 전송</b></div>
        <div data-at="2"><b>B 전송</b></div>
        <div data-at="2" style="--delay:.4s"><b>C 전송</b></div>
        <div data-at="3" class="bp-back"><b>A 결과</b></div>
        <div data-at="4" class="bp-back"><b>B 결과</b></div>
        <div data-at="4" class="bp-back" style="--delay:.4s"><b>C 결과</b></div>
      </div>
    </div>
  </div>
  <div class="bp-note">A는 학생 정보, B는 미확인 별자리, C는 보상 기준 시각입니다.<br>위에서 아래로 전송 순서를 읽습니다. 화살표 간격은 실제 소요 시간과 무관합니다.</div>
  <ol class="bp-steps">
    <li>두 방식 모두 커넥션 하나로 A를 보냅니다.</li>
    <li>파이프라이닝은 A의 응답 전에 B와 C도 보냅니다.</li>
    <li>순차 전송은 A의 응답을 받고 B를 보냅니다.</li>
    <li>파이프라이닝은 결과를 모두 받습니다. 순차 전송은 B의 응답을 받고 C를 보냅니다.</li>
    <li>순차 전송도 C의 결과를 받습니다. DB의 실행 순서는 둘 다 A, B, C입니다.</li>
  </ol>
</figure>

<figure class="bp" markdown="0">
  <figcaption>왕복이 길어지면 두 방식은 얼마나 달라질까?<small>통신 모형 · 예시</small></figcaption>
  <div id="bp-model" hidden>
    <label for="bp-rtt">DB 왕복 시간 <output for="bp-rtt"></output></label>
    <input id="bp-rtt" type="range" min="0.5" max="10" step="0.5" value="2">
    <div class="bp-key"><span>보내고 받는 시간</span><span>DB 실행</span></div>
    <div class="bp-model-rows"></div>
    <div class="bp-axis"></div>
    <div class="bp-center"></div>
  </div>
  <div class="bp-note">쿼리당 실행을 1ms로 고정하고 세 쿼리를 바로 보낼 수 있다고 가정했습니다. 풀 대기와 데이터 크기는 제외한 설명용 계산입니다.</div>
</figure>

한 연결을 쓰면 DB에서 세 쿼리를 동시에 실행할 기회는 포기해야 합니다. 대신 한 학생이 커넥션을 두 개 덜 빌리고, 쿼리 사이에 응답을 하나씩 기다리는 시간도 줄일 수 있습니다.

이 프로젝트에서 사용하는 MariaDB 커넥터는 기본적으로 파이프라이닝이 활성화되어 있습니다. 다만 이를 활용하려면 하나의 커넥션으로 앞선 쿼리의 응답을 기다리지 않고 다음 쿼리를 보내야 합니다.

메인 진입 API와 메인 정보 조회 API 모두 서로 독립적인 조회를 `Promise.all`로 함께 실행하고 있었습니다. **두 API의 차이는 커넥션을 사용하는 방식에 있었습니다.**

메인 진입 API는 트랜잭션을 시작할 때 빌린 커넥션 하나를 여러 조회가 함께 사용하고 있어 이미 파이프라이닝이 적용되고 있었습니다. 반면 메인 정보 조회 API는 각 조회가 별도의 커넥션을 빌리고 있어 파이프라이닝을 활용할 수 없었습니다.

이전에 메인 진입 API만 한 건씩 실행해 보니 DB 왕복이 약 1.2ms일 때 **커넥션을 빌려 쓴 시간이 순차 전송에서는 약 17ms, 파이프라이닝에서는 약 10ms**였습니다. 쿼리를 묶은 코드를 그대로 두고 커넥터의 파이프라이닝만 끄자 다시 약 18ms가 걸렸습니다.

<figure class="bp" markdown="0">
  <figcaption>전송 방식만 바꿔 본 커넥션 점유 시간<small>메인 진입 단건 실측</small></figcaption>
  <div class="bp-line neutral"><b>순차 전송</b><span>약 17ms</span><div class="bp-track"><i style="left:0%;right:15%"></i></div></div>
  <div class="bp-line bp-entry"><b>파이프라이닝 적용</b><span>약 10ms</span><div class="bp-track"><i style="left:0%;right:50%"></i></div></div>
  <div class="bp-line neutral"><b>같은 코드에서 설정만 끔</b><span>약 18ms</span><div class="bp-track"><i style="left:0%;right:10%"></i></div></div>
  <div class="bp-note">DB 왕복 약 1.2ms, 한 번에 한 학생씩 실행했습니다. 막대의 오른쪽 끝은 20ms입니다.</div>
</figure>

메인 진입 API에서 파이프라이닝을 적용했을 때 커넥션을 점유하는 시간이 줄어드는 것을 확인했습니다. 그래서 메인 정보 조회 API에도 같은 방식을 적용하기로 했습니다.

## 5. 여러 조회가 커넥션 하나를 함께 쓰도록 만들기
{: id="여러-조회가-커넥션-하나를-함께-쓰도록-만들기"}

메인 정보 조회 API에서 학생 정보와 미확인 별자리, 보상 기준 시각을 조회하던 코드를 다시 살펴보겠습니다.

```ts
// 변경 전에는 세 함수가 커넥션을 하나씩 빌렸습니다.
const [student, stars, since] = await Promise.all([
  readStudent(),
  readStars(),
  readRewardNoticeTime(),
]);
```

세 조회 함수는 모두 공통 DB 모듈의 `query`를 호출합니다. 기존 `query`는 트랜잭션을 시작할 때 빌려 둔 커넥션이 있으면 그 커넥션을 쓰고, 없으면 호출할 때마다 풀에서 하나씩 빌렸습니다. 메인 정보 조회에서는 트랜잭션을 시작하지 않아서 세 함수가 각자 커넥션을 빌린 겁니다.

세 조회가 커넥션 하나를 함께 사용하려면 **첫 번째 조회를 시작하기 전에 커넥션을 하나 빌려 두어야 합니다.** 세 함수가 `query`를 호출할 때마다 그 커넥션을 사용하고, 세 조회가 모두 끝난 뒤에 풀에 반납해야 합니다.

### 세 조회가 같은 커넥션을 찾는 방법
{: id="세-조회가-같은-커넥션을-찾는-방법"}

기존에는 트랜잭션을 시작할 때 빌린 커넥션을 `query`가 어떻게 찾았을까요?

공통 DB 모듈에서는 Node.js의 `AsyncLocalStorage`를 사용하고 있었습니다. 여기에 값을 저장하면 특정 함수에서 시작한 비동기 작업들이 같은 값을 꺼내 쓸 수 있습니다. 이 방식을 활용하면 세 조회 함수에 커넥션을 일일이 인자로 넘기지 않아도 `query`가 같은 커넥션을 찾을 수 있습니다.

커넥션을 빌리고 반납하는 일은 `readTogether`라는 함수에 맡겼습니다. 아래는 트랜잭션 밖에서 실행하는 부분을 간추린 코드입니다. 인자로 받는 `start`는 세 조회를 시작하는 함수입니다.

```ts
const readConnection = new AsyncLocalStorage();

async function readTogether(start) {
  const connection = await pool.getConnection();
  const scope = { connection, closed: false };

  try {
    const reads = readConnection.run(scope, start);
    try {
      return await Promise.all(reads);
    } catch (error) {
      await Promise.allSettled(reads);
      throw error;
    }
  } finally {
    scope.closed = true;
    connection.release();
  }
}
```

`readTogether`는 풀에서 빌린 커넥션을 `scope`에 담고, `readConnection.run(scope, start)`로 세 조회를 시작합니다. 이렇게 하면 세 함수가 호출하는 `query`에서 `readConnection.getStore()`로 같은 `scope`를 꺼낼 수 있습니다.

공통 DB 모듈의 `query`에서 커넥션을 찾는 부분도 한 줄 바꿨습니다.

```diff
- const transaction = currentTransaction.getStore();
+ const transaction = currentTransaction.getStore() ?? readConnection.getStore();
```

`query`는 먼저 트랜잭션에서 빌린 커넥션을 찾습니다. 트랜잭션이 없으면 `readTogether`가 빌려 둔 커넥션을 쓰고, 두 곳 모두에 없을 때만 풀에서 새로 빌립니다.

<figure class="bp" markdown="0">
  <figcaption>세 함수는 그대로 두고 커넥션을 찾는 곳만 바꿉니다<small>트랜잭션 밖</small></figcaption>
  <div class="bp-pair bp-scope">
    <div><b>변경 전</b>
      <div>학생 정보 → query → <b>1</b></div><div>별자리 → query → <b>2</b></div><div>기준 시각 → query → <b>3</b></div>
      <span class="bp-pins info" role="img" aria-label="대여 3회"><i></i><i></i><i></i></span> 각각 풀에서 대여
    </div>
    <div><b>readTogether 적용 후</b>
      <div class="bp-band info">학생 A의 커넥션 1을<br><strong>AsyncLocalStorage</strong>에 저장
      <div>학생 정보 · 별자리 · 기준 시각<br>↓<br>query → 같은 커넥션 1</div></div>
      <small>다른 학생 B의 작업 → 커넥션 2</small>
    </div>
  </div>
  <div class="bp-order">query가 찾는 순서<br><b>트랜잭션 → readTogether → 풀에서 대여</b></div>
</figure>

세 조회의 결과는 `readTogether` 안에서 `Promise.all`로 기다립니다. 조회가 모두 끝나면 `scope.closed`를 `true`로 바꾼 뒤 커넥션을 반납합니다. 뒤늦게 호출된 `query`가 이미 반납한 커넥션을 쓰지 않도록 하기 위해서입니다.

<details class="bp-method" markdown="1">
  <summary markdown="0">조회 하나가 실패했을 때도 나머지 조회를 기다리는 이유</summary>

조회 하나가 실패하면 `Promise.all`은 바로 오류를 돌려주지만, 나머지 두 쿼리는 이미 같은 커넥션으로 나갔을 수 있습니다. 그래서 `Promise.allSettled`로 나머지 조회가 끝날 때까지 기다린 뒤 처음 받은 오류를 전달했습니다. 로컬 DB에서 조회 하나를 일부러 실패시킨 뒤 다시 조회가 되는지, 사용 중인 커넥션이 남지 않는지 확인했습니다.

<figure class="bp" markdown="0" data-times="0 810 1950 3000">
  <figcaption>하나가 실패해도 나머지 조회가 끝날 때까지 기다립니다<small>실패 예시</small></figcaption>
  <div class="bp-line fail"><b>조회 A</b><span data-at="2">오류</span><div class="bp-track"><i style="left:0%;right:73%"></i></div></div>
  <div class="bp-line info"><b>조회 B</b><span data-at="3">완료</span><div class="bp-track"><i style="left:0%;right:35%"></i></div></div>
  <div class="bp-line info"><b>조회 C</b><span data-at="4">완료</span><div class="bp-track"><i style="left:0%;right:0%"></i></div></div>
  <div class="bp-brace" data-at="4" style="margin-left:27%">모두 끝난 뒤 반납</div>
  <ol class="bp-steps">
    <li>세 조회가 같은 커넥션을 씁니다.</li>
    <li>A가 실패해도 B와 C는 진행 중입니다.</li>
    <li>B가 끝나도 C가 남아 있어 반납을 미룹니다.</li>
    <li>C까지 끝나면 사용 범위를 닫고 커넥션을 반납한 뒤 오류를 전달합니다.</li>
  </ol>
  <div class="bp-note">막대 길이는 설명을 위한 예입니다.</div>
</figure>

</details>

### 메인 정보 조회에 readTogether 적용하기
{: id="메인-정보-조회에-readtogether-적용하기"}

세 조회 함수와 SQL은 그대로 두고, 조회를 시작하는 코드를 다음과 같이 바꿨습니다.

```ts
// 변경 후에는 세 함수가 커넥션 하나를 함께 씁니다.
const [student, stars, since] = await readTogether(() => [
  readStudent(),
  readStars(),
  readRewardNoticeTime(),
]);
```

여기서 세 조회 함수를 `() => [...]`로 감싼 이유는 **커넥션을 빌린 뒤에 조회를 시작하기 위해서입니다.**

만약 `readTogether([readStudent(), readStars(), readRewardNoticeTime()])`처럼 작성하면 `readTogether`가 실행되기도 전에 세 조회 함수가 먼저 호출됩니다. 이때는 아직 공유할 커넥션이 없으므로 각자 풀에서 커넥션을 빌리게 됩니다.

반면 함수로 감싸서 전달하면 `readTogether`가 커넥션을 하나 빌려 `AsyncLocalStorage`에 저장한 뒤 세 조회 함수를 호출할 수 있습니다.

이렇게 세 조회가 하나의 커넥션을 함께 사용하면서, 기존 SQL과 조회 함수를 수정하지 않고도 파이프라이닝을 적용할 수 있었습니다.

## 6. 메인 정보 조회를 개선해도 응답 시간은 여전히 1초를 넘겼습니다
{: id="메인-정보-조회를-개선하자-메인-화면은-얼마나-빨라졌을까"}

메인 정보 조회에서 서로 독립적인 쿼리들을 `readTogether`로 묶었습니다. 실험에 쓴 학생의 경우 **인증 이후 커넥션을 빌리는 횟수가 여섯 번에서 세 번으로 줄었습니다.**

<figure class="bp" markdown="0">
  <figcaption>인증 이후 커넥션을 빌린 횟수<small>학습 목표 설정 전</small></figcaption>
  <div class="bp-samples bp-borrows">
    <b>단계</b><b>개선 전</b><b>개선 후</b>
    <span>① 학생·보상</span><span class="bp-pins neutral" role="img" aria-label="대여 3회"><i></i><i></i><i></i></span><span class="bp-pins info" role="img" aria-label="대여 1회"><i></i></span>
    <span>② 보상 내역</span><span class="bp-pins neutral" role="img" aria-label="대여 1회"><i></i></span><span class="bp-pins info" role="img" aria-label="대여 1회"><i></i></span>
    <span>③ 목표 안내</span><span class="bp-pins neutral" role="img" aria-label="대여 2회"><i></i><i></i></span><span class="bp-pins info" role="img" aria-label="대여 1회"><i></i></span>
    <b>전체 대여</b><b>6회</b><b class="info">3회</b>
  </div>
  <div class="bp-note">조회 여섯 개는 그대로 두고 ①과 ③에서 각각 하나씩 빌려 함께 썼습니다.</div>
</figure>

칭찬 기능과 커넥션 풀의 크기는 그대로 두고 초당 42명이 접속하는 조건에서 다시 측정했습니다.

<figure class="bp bp-ranges" markdown="0">
  <figcaption>1~3회차의 응답 시간 p95<small>실측 · 초당 42명 · 60초</small></figcaption>
  <div class="bp-range"><b>로그인부터 메인 화면까지</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>55~76ms</span><div class="bp-track"><i style="left:0.9167%;right:98.733%"></i></div></div>
    <div class="bp-line neutral"><b>칭찬 도입 후</b><span>4,260~5,306ms</span><div class="bp-track"><i style="left:71%;right:11.5667%"></i></div></div>
    <div class="bp-line info"><b>메인 정보 개선</b><span>1,308~1,593ms</span><div class="bp-track"><i style="left:21.8%;right:73.45%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-range"><b>메인 정보 조회</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>39~55ms</span><div class="bp-track"><i style="left:0.65%;right:99.083%"></i></div></div>
    <div class="bp-line neutral"><b>칭찬 도입 후</b><span>3,133~3,950ms</span><div class="bp-track"><i style="left:52.22%;right:34.1667%"></i></div></div>
    <div class="bp-line info"><b>메인 정보 개선</b><span>648~772ms</span><div class="bp-track"><i style="left:10.8%;right:87.1333%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-note">각 선의 양 끝은 세 회차에서 얻은 p95의 최솟값과 최댓값입니다.</div>
</figure>

<details class="bp-method" markdown="1">
  <summary markdown="0">커넥션을 빌리는 횟수만 줄여도 비슷한 결과가 나왔을까?</summary>

메인 정보 조회 API를 개선하면서 인증 이후 커넥션을 빌리는 횟수가 여섯 번에서 세 번으로 줄었고, 여러 쿼리를 하나의 커넥션으로 보낼 때 파이프라이닝도 적용됐습니다.

이번 부하 테스트에서는 커넥션 하나로 쿼리를 순차 실행하는 방식까지 비교하지 않았습니다. 따라서 응답 시간이 줄어든 데 파이프라이닝이 얼마나 기여했는지는 따로 확인하지 못했습니다.

</details>

메인 화면 응답 p95는 줄었지만 세 번 모두 여전히 1초를 넘겼습니다. 메인 정보 조회가 커넥션을 빌리는 횟수를 절반으로 줄였는데도 왜 이렇게 오래 걸렸을까요?

### 다른 학생의 문제 조회가 메인 화면 응답에 영향을 준 이유
{: id="다른-학생이-다음-문제를-불러올-때도-같은-커넥션-풀을-씁니다"}

새로 접속한 학생이 메인 화면을 기다리는 동안 먼저 접속한 학생들은 다음 문제를 불러오고 있었습니다. 문제 조회와 메인 정보 조회는 같은 풀에서 커넥션을 빌립니다. 문제를 불러오는 요청들이 커넥션 다섯 개를 모두 쓰고 있다면, 메인 정보 조회가 한 번에 빌리는 커넥션을 하나로 줄여도 누군가 반납할 때까지 기다려야 합니다.

이번 실험에서 **문제 조회는 메인 정보 조회보다 두 배 가까이 자주 호출됐습니다.** 문제 하나를 불러올 때 커넥션을 몇 개나 빌리는지 코드를 살펴보니, 글과 이미지, 소리를 `Promise.all`로 함께 조회하면서 각각 커넥션을 하나씩 빌리고 있었습니다.

문제가 정해지면 글과 이미지, 소리의 식별자를 모두 알 수 있어 세 조회를 앞에서 만든 `readTogether`로 묶었습니다. 문제 하나당 커넥션을 빌리는 횟수가 세 번에서 한 번으로 줄었고, **전체 API에서 커넥션을 빌린 횟수도 매회 약 10% 줄었습니다.**

<figure class="bp" markdown="0">
  <figcaption>문제 조회가 메인 정보 조회에 미치는 영향<small>동작 예시</small></figcaption>
  <div class="bp-pair">
    <div><b>개선 전 · 문제 하나에 3개씩 요청</b>
      <div class="bp-slots">
        <span class="problem">B<small>글</small></span><span class="problem">B<small>이미지</small></span><span class="problem">B<small>소리</small></span><span class="problem">C<small>글</small></span><span class="problem">C<small>이미지</small></span>
      </div>
      <div class="bp-queueing">대기 중 · C의 소리, A의 메인 정보</div>
    </div>
    <div><b>개선 후 · 문제 하나에 1개씩 요청</b>
      <div class="bp-slots">
        <span class="problem">B<small>문제</small></span><span class="problem">C<small>문제</small></span><span class="info">A<small>메인</small></span><span class="neutral">빈칸</span><span class="neutral">빈칸</span>
      </div>
      <div class="bp-queueing info">대기 없이 A의 메인 정보 조회 시작</div>
    </div>
  </div>
</figure>

## 7. 문제 조회를 개선하자 메인 화면도 빨라졌습니다
{: id="문제-조회를-개선하자-메인-화면도-빨라졌습니다"}

메인 정보 조회 코드는 그대로 두고 문제 조회만 추가로 바꿨습니다. 초당 42명이 접속하는 조건에서 같은 회차의 변경 전후를 비교하니, **로그인부터 메인 화면에 필요한 응답을 모두 받기까지 걸린 시간의 p95가 세 번 모두 약 1.3~1.5초 줄었습니다.**

<figure class="bp bp-paired" markdown="0">
  <figcaption>문제 조회를 바꾸자 1~3회차 모두 더 빨라졌습니다<small>실측 · 초당 42명</small></figcaption>
  <div class="bp-key bp-pairkey"><span>메인 정보만 개선</span><span>문제 조회까지 개선</span></div>
  <div class="bp-line problem"><b>1회　1,382 → 48ms</b><span>1,334ms 단축</span><div class="bp-track"><i style="left:1.2%;right:65.45%"></i></div></div>
  <div class="bp-line problem"><b>2회　1,593 → 50ms</b><span>1,543ms 단축</span><div class="bp-track"><i style="left:1.25%;right:60.175%"></i></div></div>
  <div class="bp-line problem"><b>3회　1,308 → 53ms</b><span>1,255ms 단축</span><div class="bp-track"><i style="left:1.325%;right:67.3%"></i></div></div>
  <div class="bp-axis"><span>0</span><span>1초</span><span>2초</span><span>3초</span><span>4초</span></div>
  <div class="bp-note">로그인부터 첫 화면까지의 p95입니다. 1~3회차에서 같은 회차의 변경 전후를 비교했습니다.</div>
</figure>

<figure class="bp bp-ranges" markdown="0">
  <figcaption>1~3회차의 응답 시간 p95<small>실측 · 초당 42명 · 60초</small></figcaption>
  <div class="bp-range"><b>로그인부터 메인 화면까지</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>55~76ms</span><div class="bp-track"><i style="left:0.9167%;right:98.733%"></i></div></div>
    <div class="bp-line neutral"><b>칭찬 도입 후</b><span>4,260~5,306ms</span><div class="bp-track"><i style="left:71%;right:11.5667%"></i></div></div>
    <div class="bp-line neutral"><b>메인 정보 개선</b><span>1,308~1,593ms</span><div class="bp-track"><i style="left:21.8%;right:73.45%"></i></div></div>
    <div class="bp-line problem"><b>문제 조회까지 개선</b><span>48~53ms</span><div class="bp-track"><i style="left:0.8%;right:99.1167%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-range"><b>메인 정보 조회</b>
    <div class="bp-line neutral"><b>칭찬 도입 전</b><span>39~55ms</span><div class="bp-track"><i style="left:0.65%;right:99.083%"></i></div></div>
    <div class="bp-line neutral"><b>칭찬 도입 후</b><span>3,133~3,950ms</span><div class="bp-track"><i style="left:52.22%;right:34.1667%"></i></div></div>
    <div class="bp-line neutral"><b>메인 정보 개선</b><span>648~772ms</span><div class="bp-track"><i style="left:10.8%;right:87.1333%"></i></div></div>
    <div class="bp-line problem"><b>문제 조회까지 개선</b><span>23~26ms</span><div class="bp-track"><i style="left:0.3833%;right:99.5667%"></i></div></div>
    <div class="bp-axis"><span>0</span><span>2초</span><span>4초</span><span>6초</span></div>
  </div>
  <div class="bp-note">각 선의 양 끝은 세 회차에서 얻은 p95의 최솟값과 최댓값입니다.</div>
</figure>

다만 부하 테스트 도구와 API 서버, DB가 한 PC의 자원을 나눠 썼기 때문에 이 결과만으로 운영 환경의 응답 시간을 예측하기는 어렵습니다.

## 8. 새 기능을 개발할 때 기존 기능의 응답 시간도 살펴보게 된 이유
{: id="회고"}

칭찬 기능을 배포하기 전에 제가 가장 걱정했던 건 학생들이 칭찬 한마디 때문에 메인 화면을 평소보다 오래 기다리게 되는 일이었습니다. 여러 학생이 한꺼번에 접속하면 저마다 다른 학습 기록을 읽고 칭찬을 고르는 데 시간이 많이 걸릴 거라고 예상했습니다. 그런데 막상 부하를 높여 보니 칭찬을 다 고르고도 학생은 자신의 등급과 보상 내역을 한참 더 기다려야 했습니다.

돌이켜 보면 처음부터 메인 화면에 필요한 응답을 모두 받을 때까지 시간을 재길 잘했다는 생각이 듭니다. 칭찬을 고르는 데 걸린 시간만 쟀다면 그 뒤에 이어진 기다림은 제 눈에 보이지 않았을 겁니다. 그 시간을 줄이려고 같은 커넥션 풀을 쓰는 요청들을 따라가다 보니, 다른 학생이 다음 문제를 불러오는 방식까지 살펴보게 됐습니다. 덕분에 칭찬 기능을 그대로 두고도 학생이 메인 화면을 기다리는 시간을 줄일 수 있다는 걸 배포 전에 확인했습니다.

문제 조회와 메인 정보 조회가 같은 커넥션 풀을 쓰기 때문에 한 학생이 다음 문제를 불러오는 동안 다른 학생이 메인 화면을 더 오래 기다릴 수 있었습니다. 이 경험을 계기로 새 기능을 개발할 때는 같은 자원을 쓰는 기존 기능의 응답 시간도 함께 살펴보게 됐습니다.
