---
header:
  teaser: /assets/images/posts/qa-agent-tool-1.webp
  og_image: /assets/images/posts/qa-agent-tool-1.webp
  og_image_alt: "돋보기를 든 살피가 브라우저에서 QA 체크리스트와 버그 표시를 살펴보고 있다."

title: "3일 만에 만든 QA 에이전트, 동료들의 수고를 덜었을까? (1)"
series: "AI 에이전트 QA 도구"
excerpt: "설문에 응답한 동료 17명 중 11명은 직접 반복하는 작업이 줄었다고 답했습니다. 그중 3명은 QA에 걸리는 시간이 전과 비슷하다고 했습니다. 에이전트가 문제를 대신 풀어 준 뒤에도 어떤 일이 남아 있었을까요?"

categories:
  - AI

tags:
  - AI
  - Backend
  - QA
  - AI Agent

toc_label: "QA 도구 1편"
toc: true
toc_sticky: true

permalink: /ai/qa-agent-tool-1/
date: 2026-12-13
last_modified_at: 2026-12-21

published: true
---

<link rel="stylesheet" href="/assets/css/qa-agent-tool-1.css">

<script defer src="/assets/js/qa-agent-tool-1.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

수학 학습 서비스에서 기획자가 학습자에게 배정된 과제를 직접 풀어 본다고 해 보겠습니다. 60문제를 풀고 마지막 답을 제출했는데 학습 완료 안내가 뜨지 않습니다.

개발자가 버그를 고친 뒤, 기획자는 완료 안내가 제대로 뜨는지 다시 확인하려고 합니다. 그런데 이미 끝낸 과제를 열어 봐도 마지막 답을 제출하는 순간으로 돌아갈 수는 없습니다. 과제를 새로 시작하니 화면에 첫 번째 문제가 나옵니다.

**확인하고 싶은 건 화면 하나인데, 거기까지 가려면 방금 풀었던 문제를 처음부터 또 풀어야 합니다.**

<figure class="qa1 qa1-motion" id="qa1-retry" markdown="0">
  <figcaption>마지막 답을 제출한 순간으로 돌아가려면?</figcaption>
  <div class="qa1-pair">
    {% for attempt in (1..2) %}
    <div>
      <b class="qa1-tag">{% if attempt == 1 %}첫 테스트{% else %}버그 수정 후{% endif %}</b>
      <div class="qa1-screen">
        <div class="qa1-head">{% if attempt == 1 %}1번부터 풀이{% else %}1번부터 다시 풀이{% endif %}<b class="qa1-count" aria-hidden="true"> / 60</b></div>
        <div class="qa1-progress" aria-hidden="true">
          {% for n in (1..60) %}<i style="--n:{{ n }}"></i>{% endfor %}
        </div>
        <div class="qa1-submit">
          60번 답 제출
          {% if attempt == 1 %}
          <b class="qa1-red">완료 안내가 뜨지 않음</b>
          {% else %}
          <b class="qa1-green">✓ 학습 완료 안내가 뜸</b>
          {% endif %}
        </div>
      </div>
    </div>
    {% endfor %}
  </div>
  <div class="qa1-note">완료 안내 하나를 확인하기 위해 같은 60문제를 두 번 풀었습니다.</div>
</figure>

## 원하는 화면까지 가는 과정을 줄일 수 없을까?

이전 프로젝트에서도 버그를 고칠 때마다 동료들이 문제가 생긴 화면까지 가려고 같은 작업을 반복하곤 했습니다. 수학 학습 서비스의 QA를 앞두고 그때가 떠올랐습니다.

이번에는 기획자, 학습 콘텐츠를 만드는 연구원, 디자이너, 개발자까지 18명이 QA를 나눠 맡았습니다. 테스트 계정의 진도를 조정해 과제 뒷부분부터 풀 수 있도록 준비해 주는 방법도 있었습니다. 다만 18명 중 학습 기록을 직접 바꿀 수 있는 사람은 개발자인 저 한 명이었습니다.

같은 과제라도 무엇을 확인하느냐에 따라 필요한 준비가 달랐습니다. 문항마다 채점이 제대로 되는지 보려면 처음부터 풀어야 하고, 뒷부분의 해설 한 줄을 검수하려면 해당 문제가 나오는 곳까지 가야 합니다.

**제가 테스트 시나리오를 일일이 만들어 두지 않아도 동료들이 각자 필요한 테스트를 실행할 수 있을까요?** 평소 동료에게 부탁하듯 확인하고 싶은 내용을 말하면 AI 에이전트가 테스트 순서를 정하고 앱을 직접 조작해 주는 도구를 만들어 보기로 했습니다.

## 3일 만에 만든 QA 에이전트

제가 혼자 3일 동안 개발한 첫 시제품은 브라우저에서 사람이 하던 일을 그대로 따라 했습니다. 완료 안내를 확인해 달라고 하면 에이전트가 첫 문제부터 하나씩 풀었습니다.

앞에서 예로 든 기획자가 이 도구로 어떻게 테스트를 맡기고 결과를 확인하는지 살펴보겠습니다. 아래 세 화면은 시제품 공개 후 기능을 더한 버전에 익명화한 데이터를 넣어 캡처했습니다.

**① 확인하고 싶은 일을 적습니다.** 기획자가 “진행 중인 과제 하나를 끝까지 풀고 완료 안내가 뜨는지 확인해 줘”라고 적으면 에이전트가 테스트 계획을 세웁니다.

<figure class="qa1 qa1-shot qa1-home" markdown="0">
  <figcaption>요청 예시에서 완료 안내 확인을 선택</figcaption>
  <img src="/assets/images/posts/qa-home.png" alt="확인할 일을 직접 입력하거나 요청 예시를 고를 수 있는 첫 화면 · 전체 화면 보기">
  <div class="qa1-note">첫 번째 예시의 ‘처방 프로그램’은 학습자에게 배정된 과제입니다.</div>
</figure>

**② 계획을 읽고 승인합니다.** 계획에 ‘과제를 완료한다’고만 적혀 있다면 과제를 끝내고도 정작 안내가 뜨는지는 놓칠 수 있습니다. 그래서 실행 전에 기획자가 테스트 순서와 기대 결과를 읽고, 빠진 조건은 채팅으로 추가해 달라고 할 수 있게 했습니다. 에이전트는 기획자가 계획을 승인하면 테스트를 시작합니다.

<figure class="qa1 qa1-shot qa1-approval" markdown="0">
  <figcaption>승인 전에 확인할 기대 결과와 계정 영향</figcaption>
  <img src="/assets/images/posts/qa-approval.png" alt="학습 완료 안내를 확인할 순서와 기대 결과, 계정에 미칠 영향이 적힌 승인 화면 · 전체 화면 보기">
  <div class="qa1-note">‘프레임’은 앱이 풀이 결과를 한꺼번에 저장하는 문제 묶음입니다. 앞부분을 미리 준비하는 기능은 시제품 공개 후 추가했습니다. 저장된 계획에서 로그인 단계 등을 생략해 승인 전 화면을 재구성했습니다.</div>
</figure>

**③ 판정과 녹화를 함께 봅니다.** 에이전트가 ‘통과’라고 해도 어디까지 확인했는지 몰라 기획자가 문제를 다시 풀어야 한다면, 판정을 검토하는 일만 하나 더 생깁니다. 그래서 첫 시제품부터 실행 과정을 녹화했습니다. 기획자는 녹화에서 마지막 답을 제출한 장면을 찾아 완료 안내가 떴는지 직접 볼 수 있습니다.

<figure class="qa1 qa1-shot qa1-result" markdown="0">
  <figcaption>통과 판정과 실행 녹화</figcaption>
  <img src="/assets/images/posts/qa-result.png" alt="통과 판정 아래에 녹화 영상과 진행 단계, 판정에 대한 의견 버튼이 있는 결과 화면 · 전체 화면 보기">
  <div class="qa1-note">개발 환경에서 실행한 결과입니다. ‘15프레임’은 미리 준비한 15묶음입니다. ‘각 1초’는 묶음마다 풀이 시간으로 입력한 모의 값입니다. 녹화에 담긴 학습 앱 화면은 가렸습니다.</div>
</figure>

## 직접 사용해 본 동료들의 반응

시제품을 공개하면서 동료들에게 실제 QA에 써 보고 불편한 점을 알려 달라고 부탁했습니다. 결과 화면에서 ‘틀려요’를 누르면 계획과 실행, 판정 중 어디가 기대와 달랐는지 남길 수 있게 했고, 동료들과 직접 이야기도 나눴습니다.

버그를 고친 뒤 같은 조건으로 테스트를 다시 실행하고 싶다거나, 녹화에서 버그가 발생한 구간만 잘라 개발자에게 공유하고 싶다는 의견이 있었습니다. 테스트가 어디까지 진행됐는지 알고 싶다는 동료도 있었고, 여러 정책이 얽힌 일을 맡기면 처음부터 계획이 기대와 다르다는 동료도 있었습니다.

그중에서도 **긴 과제를 맡기면 시간이 너무 오래 걸리고 도중에 멈추기도 한다**는 의견에 주목했습니다. 앞서 예로 든 기획자라면 한참을 기다리고도 완료 안내를 보지 못해 결국 직접 문제를 풀어야 합니다. 처음에 제가 덜어 주고 싶었던 일이 그대로 남는 셈이라 이 문제부터 해결하기로 했습니다.

## 문제를 대신 풀어 주면 해결될 줄 알았습니다

에이전트가 문제를 푸는 동안 어디에 시간을 쓰는지 알아보려고 문항별 채점과 화면 전환을 확인했던 테스트의 실행 기록을 살펴봤습니다. 답을 고르고 화면이 바뀌기를 기다린 뒤, 새 화면을 살펴보고 다음 행동을 정하는 과정이 반복됐습니다.

<figure class="qa1 qa1-motion" id="qa1-loop" markdown="0">
  <figcaption>한 문제를 풀 때마다 반복하는 일</figcaption>
  <div class="qa1-pair">
    <div class="qa1-stack" aria-hidden="true">
      {% for n in (1..3) %}
      <div class="qa1-screen">
        <div class="qa1-head">문제 풀이 예시 <b>{{ n }} / 60</b></div>
        <div class="qa1-sum">{{ n | plus: 2 }} + 4 = ?</div>
        <div class="qa1-choices"><span>{{ n | plus: 5 }}</span><span class="qa1-picked">{{ n | plus: 6 }}</span><span>{{ n | plus: 7 }}</span></div>
      </div>
      {% endfor %}
    </div>
    <div class="qa1-steps">
      <span>① 답 선택</span><span>② 화면 전환 대기</span>
      <span>③ 새 화면 확인</span><span>④ 다음 행동 결정</span>
    </div>
  </div>
  <div class="qa1-note">다음 문제에서도 같은 네 단계를 거칩니다.</div>
</figure>

문항마다 채점 결과가 나오고 다음 문제로 넘어가는지 확인하려면 매번 화면을 봐야 합니다. 그런데 기획자가 보고 싶은 게 마지막 답을 제출한 직후의 완료 안내라면, **앞의 문제를 풀 때도 매번 화면을 살펴볼 필요가 있을까요?**

학습 앱에서 쓰는 API로 앞의 문제들을 미리 정답 처리해 두면 마지막 문제 하나만 화면에서 풀어도 될 것 같았습니다. 그런데 이 앱은 여러 문제의 답을 한 묶음으로 모아 서버에 제출합니다. 마지막 묶음까지 API로 제출하면 서버에는 과제를 완료한 기록이 남지만, 앱에서 답을 제출했을 때 완료 안내가 뜨는지는 볼 수 없습니다.

그래서 완료 안내를 확인할 때는 API로 마지막 묶음 직전까지 풀이 기록을 미리 저장하고, 마지막 묶음은 에이전트가 브라우저에서 직접 풀고 제출하도록 했습니다.

<figure class="qa1 qa1-motion" id="qa1-compare" markdown="0">
  <figcaption>마지막 묶음을 앱에서 풀어야 하는 이유</figcaption>
  <div class="qa1-method">
    <div class="qa1-head"><b>첫 시제품</b><span>모두 앱에서 풀이</span></div>
    <div class="qa1-blocks">{% for n in (1..6) %}<span>앱</span>{% endfor %}</div>
    <div class="qa1-outcome">마지막 제출 직후의 화면을 볼 수 있음</div>
  </div>
  <div class="qa1-method">
    <div class="qa1-head"><b>모두 API로 제출한다면</b></div>
    <div class="qa1-blocks">{% for n in (1..6) %}<span class="qa1-green">API</span>{% endfor %}</div>
    <div class="qa1-outcome qa1-red">완료 기록은 남지만 앱 화면은 확인할 수 없음</div>
  </div>
  <div class="qa1-method">
    <div class="qa1-head"><b>개선 후</b><span>마지막 묶음만 앱에서 풀이</span></div>
    <div class="qa1-blocks">{% for n in (1..5) %}<span class="qa1-green">API</span>{% endfor %}<span>앱</span></div>
    <div class="qa1-bundle">
      <b>51~60번</b><span aria-hidden="true">{% for n in (1..10) %}<i></i>{% endfor %}</span>
      <b>답 10개를 함께 제출 → 완료 안내 확인</b>
    </div>
  </div>
  <div class="qa1-note">60문제를 6묶음으로 나눈 예시입니다. 재생 속도는 실제 소요 시간과 무관합니다.</div>
</figure>

앞부분을 미리 준비하면 테스트 계정의 진도가 실제로 바뀝니다. 동료가 풀던 기록을 덮어쓰지 않도록 이미 통과한 묶음은 건너뛰고, 새로 답을 저장할 구간에 풀이 기록이 남아 있으면 작업을 중단하도록 했습니다.

개발 환경에서 이 방식으로 테스트한 뒤 녹화를 확인했습니다. 에이전트가 마지막 묶음을 직접 풀고 **마지막 답을 제출한 직후에 완료 안내가 뜨는 장면**이 담겨 있었습니다.

어떤 테스트에서 앞부분을 건너뛸 수 있는지 판단하고 기존 진도를 지키면서 풀이 기록을 저장한 과정은 [3편](/ai/qa-agent-tool-3/)에서 자세히 다룹니다.

## 동료들의 QA는 실제로 편해졌을까?

이번에는 에이전트를 써 본 동료들에게 직접 QA를 하던 때와 비교해 반복하는 작업량과 전체 QA 시간이 각각 어떻게 달라졌는지 물었습니다. 감사하게도 저를 제외한 팀원 17명이 모두 설문에 응해 주셨습니다. 사용 경험 전반을 물었기 때문에 이 결과만으로는 앞부분을 미리 준비하는 기능이 시간을 얼마나 줄였는지 알 수 없습니다.

<figure class="qa1" markdown="0">
  <figcaption>직접 QA를 하던 때와 비교하면?</figcaption>
  <div class="qa1-charts">
    {% include blog/qa1-chart.html title="직접 반복하는 작업량" rows="매우 감소:3,감소:8,변화 없음:6,증가:0" %}
    {% include blog/qa1-chart.html title="전체 QA 시간" rows="매우 많이 감소:2,조금 감소:6,비슷함:3,조금 증가:4,비교 어려움:2" %}
  </div>
  <div class="qa1-note">사내 설문 결과 · 17명이 체감한 변화입니다.</div>
</figure>

17명 중 11명은 직접 반복해야 하는 작업이 줄었다고 답했습니다. **그중 8명은 QA 시간도 줄었지만, 3명은 전과 비슷했습니다.** 나머지 6명 중 4명은 오히려 시간이 늘었고, 2명은 비교하기 어렵다고 했습니다.

<figure class="qa1 qa1-motion" id="qa1-flow" markdown="0">
  <figcaption>반복 작업이 줄면 시간도 줄었을까?</figcaption>
  <div class="qa1-note">설문 응답자 17명 · 점 하나가 한 사람입니다.</div>
  <div class="qa1-people">
    <div class="qa1-head">직접 반복한 작업량<span>전체 QA 시간</span></div>
    <div class="qa1-group">
      <b>감소 11명</b>
      <div>
        <div class="qa1-line qa1-green"><span aria-hidden="true">{% for n in (1..8) %}<i></i>{% endfor %}</span>감소 8명</div>
        <div class="qa1-line qa1-purple"><span aria-hidden="true">{% for n in (1..3) %}<i></i>{% endfor %}</span>비슷함 3명</div>
      </div>
    </div>
    <div class="qa1-group">
      <b>변화 없음 6명</b>
      <div>
        <div class="qa1-line qa1-red"><span aria-hidden="true">{% for n in (1..4) %}<i></i>{% endfor %}</span>증가 4명</div>
        <div class="qa1-line qa1-gray"><span aria-hidden="true">{% for n in (1..2) %}<i></i>{% endfor %}</span>비교 어려움 2명</div>
      </div>
    </div>
  </div>
  <div class="qa1-note">변화의 크기와 관계없이 같은 방향의 응답을 합쳤습니다.</div>
</figure>

반복 작업이 줄었는데도 시간은 왜 비슷했을까요? 세 분 중 한 분은 무엇이 가장 도움이 됐느냐는 질문에 이렇게 답했습니다.

> 마지막 팝업 보려고 처음부터 풀 필요가 없어서 좋았어요.

그런데 같은 분이 불편했던 점을 묻는 질문에는 이렇게 답했습니다.

> 팝업이 뜰 때 버튼 위치가 살짝 움직이는 건지 녹화만으로 판단하기 어려워서 직접 확인했어요.

제가 개발 환경에서 확인한 건 완료 안내가 뜨는지였습니다. 이 동료는 팝업이 뜨는 순간 버튼이 움직이는지까지 봐야 했습니다. 같은 장면을 녹화해도 무엇을 확인하느냐에 따라 녹화만으로 충분한지가 달라졌습니다.

## 에이전트가 확인한 것과 동료가 확인하고 싶었던 것

그렇다면 QA 시간이 늘었다고 답한 네 분에게는 어떤 일이 남아 있었을까요? 설문에서 테스트 결과를 얼마나 신뢰하는지 물었는데, 네 분 모두 5점 만점에 2점을 줬습니다.

<figure class="qa1" markdown="0">
  <figcaption>테스트 결과 신뢰도</figcaption>
  {% include blog/qa1-chart.html rows="1점:0,2점:4,3점:7,4점:6,5점:0" highlight="2점" %}
  <div class="qa1-note">응답자 17명 중 <b class="qa1-red">2점을 준 4명</b>은 모두 QA 시간이 늘었다고 답했습니다.</div>
</figure>

점수만으로는 시간이 늘어난 이유를 알 수 없어, 이분들이 직접 적어 준 경험을 살펴봤습니다.

> 수정된 버튼의 눌림 색상을 보고 싶었는데 다음 화면이 열렸다는 설명만 있어 다시 눌러 봤어요.

다른 한 분은 목표 학습 시간을 바꾼 뒤 다시 접속해도 설정이 유지되는지 확인해 달라고 했습니다. 에이전트는 시간을 바꾼 직후까지만 확인했고, 결국 동료가 직접 다시 접속해야 했습니다.

이 동료는 결과 화면에서 요청한 조건별로 확인한 것과 놓친 것을 나눠 보고 싶다고 했습니다. ‘학습 시간 변경’은 확인했고 ‘재접속 후 설정 유지’는 확인하지 못했다는 걸 알면, 어디서부터 직접 확인해야 할지 판단할 수 있기 때문입니다.

## 동료들과 함께 만들어 가는 QA 도구

전반적인 만족도를 묻는 질문에는 17명 중 8명이 4점 이상을 줬습니다. 5명은 3점, 4명은 2점을 줬습니다.

<figure class="qa1" markdown="0">
  <figcaption>전반적인 만족도</figcaption>
  {% include blog/qa1-chart.html rows="1점:0,2점:4,3점:5,4점:6,5점:2" %}
  <div class="qa1-note">응답자 17명 중 8명이 4점 이상을 줬습니다.</div>
</figure>

<details class="qa1" markdown="0">
  <summary>전체 설문 결과 보기 · 추가 7개 항목</summary>
  <div class="qa1-charts">
    {% include blog/qa1-chart.html title="담당 업무" rows="디자인:5,수학 연구원:4,기획 / PM:3,콘텐츠 제작:3,프론트엔드 개발:2" %}
    {% include blog/qa1-chart.html title="사용 횟수" rows="1회:3,2~3회:5,4~5회:4,6~10회:4,11회 이상:1" %}
    {% include blog/qa1-chart.html title="사용 목적 · 17명, 복수 응답 35건" rows="기능 정상 동작 확인:9,기획·정책 일치 확인:6,테스트 녹화·공유:5,동일 작업 반복:5,버그 수정 확인:4,기능 체험:3,버그 재현:3" wide=true %}
    {% include blog/qa1-chart.html title="테스트 사전 준비 시간" rows="매우 감소:1,감소:5,변화 없음:6,증가:4,해당 없음:1" %}
    {% include blog/qa1-chart.html title="QA 피로도" rows="매우 감소:2,감소:6,변화 없음:5,증가:4" %}
    {% include blog/qa1-chart.html title="개발자에게 도움을 요청하는 횟수" rows="감소:5,변화 없음:7,증가:1,해당 없음:4" %}
    {% include blog/qa1-chart.html title="개발자의 도움을 기다리는 시간" rows="감소:4,변화 없음:9,해당 없음:4" %}
  </div>
  <div class="qa1-note">각 문항에 17명이 응답했습니다. 사용 목적은 여러 개를 선택할 수 있었습니다.</div>
</details>

5점을 준 한 분은 과제 뒷부분의 해설을 검수할 때 어떤 일이 줄었는지 설명해 줬습니다.

> 뒷부분에 있는 해설 한 줄을 수정해도 앞 문제부터 풀었는데 지금은 수정한 장면만 찾아서 검수해요.

이 답변을 읽으니 팝업이 뜰 때 버튼이 움직이는지 직접 확인했던 동료가 떠올랐습니다. 두 분 모두 앞 문제를 다시 풀 필요가 없어졌지만, 해설을 검수한 동료는 QA 시간이 많이 줄었다고 했고 팝업을 확인한 동료는 전과 비슷했다고 했습니다.

<figure class="qa1" markdown="0">
  <figcaption>녹화를 보고 검수를 마칠 수 있었을까?</figcaption>
  <div class="qa1-pair">
    <div>
      <b class="qa1-tag">해설 한 줄 검수</b>
      <div class="qa1-video" aria-hidden="true">
        <div class="qa1-paper"><i></i><b>수정한 해설 한 줄</b><i></i></div>
      </div>
      <div class="qa1-outcome">녹화에서 읽고 검수 완료<br><b>QA 시간이 많이 줄어듦</b></div>
    </div>
    <div class="qa1-purple">
      <b class="qa1-tag">팝업 버튼의 움직임 확인</b>
      <div class="qa1-video" aria-hidden="true">
        <div class="qa1-paper">학습 완료<b>확인</b></div>
      </div>
      <div class="qa1-outcome">녹화로 판단하기 어려워 직접 확인<br><b>QA 시간은 비슷함</b></div>
    </div>
  </div>
  <div class="qa1-note">두 동료가 확인하려던 장면을 설명하기 위해 그린 예시입니다.</div>
</figure>

처음에는 동료들이 직접 반복하는 작업을 줄여 주면 QA에 걸리는 시간도 자연스럽게 줄어들 거라고 생각했습니다. 그런데 녹화에서 해설 한 줄을 읽을 수 있다고 해서 버튼의 미세한 움직임까지 구별할 수 있는 건 아니었습니다.

이제는 에이전트가 대신한 일과 함께 **결과를 받아 본 동료가 그 자리에서 업무를 마칠 수 있었는지**도 살펴보려 합니다.

수학 학습 서비스의 QA를 위해 만든 이 도구를 다른 프로젝트에서도 써 보자는 제안이 동료들에게서 나왔습니다. 지금은 여러 프로젝트에서 함께 쓸 수 있도록 **정식 사내 서비스로 발전시켜 나가고 있습니다.**

혼자 만든 시제품에 동료들의 의견을 하나씩 반영하며 함께 쓸 제품으로 키워 가는 과정이 무척 즐겁고 뿌듯합니다.

[2편](/ai/qa-agent-tool-2/)에서는 동료의 요청을 테스트 계획으로 옮기고, 승인받은 계획에 따라 브라우저를 조작하는 에이전트를 어떻게 설계하고 구현했는지 소개하겠습니다.
