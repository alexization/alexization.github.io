---
header:
  teaser: /assets/images/posts/qa-agent-tool-3-v2.webp
  og_image: /assets/images/posts/qa-agent-tool-3-v2.webp
  og_image_alt: "살피 머리 위에 초시계가 떠 있다. 빨리 감기 화살표가 마지막 문제를 가리키고 화면에 ‘학습 완료’ 안내가 보인다."

title: "QA 에이전트는 어디까지 직접 확인해야 할까? (3)"
series: "AI 에이전트 QA 도구"
excerpt: "QA 에이전트에게 수학 문제를 수십 개씩 풀게 하면 시간이 오래 걸리고 검수가 도중에 멈추기도 한다는 의견을 받았습니다. 마지막 답을 제출한 직후의 화면만 확인하면 되는 과제에서 앞부분을 미리 처리하면 실행 모델 호출 횟수와 전체 실행 시간은 얼마나 줄어들까요?"

categories:
  - AI

tags:
  - AI
  - Backend
  - QA
  - AI Agent

toc_label: "QA 도구 3편"
toc: true
toc_sticky: true

permalink: /ai/qa-agent-tool-3/
date: 2026-12-15
last_modified_at: 2026-12-28

published: true
---

<link rel="stylesheet" href="/assets/css/qa3-timeline.css">
<script defer src="/assets/js/qa3-figures.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

<span id="1-동료들이-맡긴-qa는-왜-중간에-멈췄을까" aria-hidden="true"></span>

<span id="1-과제-검수는-왜-중간에-멈췄을까" aria-hidden="true"></span>

## 1. 과제 검수는 왜 오래 걸리고 중간에 멈췄을까?

제가 개발하던 수학 학습 서비스에서는 과제 하나를 끝내려면 보통 30~40문제를 풀어야 했습니다. [1편에서 소개한 QA 에이전트](/ai/qa-agent-tool-1/#3일-동안-만든-첫-시제품)를 공개한 뒤, **수십 문제를 풀게 하면 시간이 너무 오래 걸리고 검수가 도중에 멈추기도 한다**는 의견을 받았습니다.

예를 들어 기획자가 과제의 마지막 답을 제출했는데 완료 안내가 뜨지 않았다고 해 보겠습니다. 개발자가 버그를 고친 뒤, 기획자는 에이전트에게 이렇게 부탁할 수 있습니다.

> 마지막 답을 제출한 직후 완료 안내가 뜨는지 확인하고 그 장면을 녹화해 줘.

이미 끝낸 과제를 다시 열어도 마지막 답을 제출하는 순간으로 돌아갈 수는 없습니다. 에이전트도 새 과제를 시작하면 첫 문제부터 다시 풀어야 합니다. 한참을 기다린 기획자가 결국 직접 문제를 풀어야 한다면, 제가 처음에 이 도구로 덜어 주고 싶었던 일이 그대로 남습니다.

{% capture speed %}
<svg viewBox="0 0 280 116" role="img" aria-label="게와 애벌레 중 느린 애벌레를 선택한 모습">
  <path d="M0 94Q70 76 140 94T280 94V116H0Z" fill="#f2ead7"/>
  <g stroke="#be442f" stroke-width="5" fill="#ff805a" stroke-linecap="round" stroke-linejoin="round">
    <path fill="none" d="M45 67l-19 1-7 10m26-1-12 3-5 10m58-23 19 1 7 10M86 77l12 3 5 10M48 60 32 44m51 16 16-16"/>
    <path d="M32 46q-23-2-12-24l8 13 7-12q15 16-3 23m67 0q23-2 12-24l-8 13-7-12q-15 16 3 23"/>
    <ellipse cx="66" cy="67" rx="33" ry="22"/>
  </g>
  <g fill="#392e39"><circle cx="55" cy="62" r="3"/><circle cx="77" cy="62" r="3"/></g>
  <path d="M60 72q6 7 12 0" fill="none" stroke="#392e39" stroke-width="3"/>
  <g stroke="#38704b" stroke-width="3" fill="#a3d969" stroke-linecap="round">
    <path d="M186 59l-6-15m15 14 5-16M213 83l-3 7m22-8 2 8m-42-11-3 8"/>
    <circle cx="236" cy="74" r="11"/><circle cx="222" cy="70" r="13"/><circle cx="207" cy="73" r="13"/><circle cx="190" cy="66" r="17"/>
  </g>
  <circle cx="184" cy="63" r="3" fill="#234833"/>
  <path d="M182 71q4 5 9 0" fill="none" stroke="#234833" stroke-width="2"/>
  <circle cx="209" cy="62" r="48" stroke="#218cf2" stroke-width="3" fill="none"/>
</svg>
{% endcapture %}
{% capture notice %}<div class="q3-notice"><b aria-hidden="true">✓</b>학습을 완료했어요</div>{% endcapture %}
<figure class="qa3" markdown="0">
  <figcaption>마지막 답 제출 전후 · 학습 화면 예시</figcaption>
  <div class="q3-pair">
    <div><b>16번째 문제에서 답 선택</b><div class="q3-scene">{{ speed }}</div></div>
    <div><b>제출 직후 안내 표시</b>{{ notice }}</div>
  </div>
  <div class="qa3-note">16문제 과제를 예로 들어 학습 화면을 재구성했습니다.</div>
</figure>

[2편](/ai/qa-agent-tool-2/#1-검수-과정에서-무엇을-에이전트에게-맡길까)에서 살펴봤듯이 QA 에이전트의 **대화 모델**은 채팅으로 받은 요청을 검수 계획으로 정리합니다. 요청자가 계획을 승인하면 **실행 모델**이 그 계획과 실제 화면을 보고 QA 서버에 필요한 조작을 요청합니다.

<figure class="qa3" markdown="0">
  <figcaption>검수 요청부터 학습 화면 조작까지</figcaption>
  <div class="q3-route">
    <b class="q3-person">기획자</b><span>검수 요청</span><b class="q3-chat">대화 모델</b><span>계획 제안</span><b class="q3-person">기획자</b>
  </div>
  <div class="q3-divider">계획 승인 후</div>
  <div class="q3-route">
    <b class="q3-model">실행 모델</b><span>조작 요청</span><b class="q3-server">QA 서버</b><span>클릭·촬영</span><b class="q3-screen">학습 화면</b>
  </div>
  <div class="qa3-note">QA 서버가 촬영한 화면을 실행 모델에 전달하면 실행 모델은 다음 조작을 결정합니다.</div>
</figure>

어디에서 시간이 걸리는지 알아보려고 실행 로그를 열어 봤습니다. 문항마다 채점 결과와 화면 전환을 검수한 기록에서 같은 과정이 반복됐습니다. QA 서버는 한 문제를 풀 때 실행 모델을 두 번씩 호출했습니다.

<figure class="qa3" markdown="0">
  <figcaption>선택형 한 문제 · 실행 모델 호출 2회</figcaption>
  <div class="q3-flow">
    <div class="q3-model"><b>실행 모델 · 1차 호출</b>보기 선택</div>
    <div><b>QA 서버</b>클릭 후 대기</div>
    <div class="q3-model"><b>실행 모델 · 2차 호출</b>화면 촬영 요청</div>
    <div><b>QA 서버</b>다음 화면 촬영</div>
  </div>
  <div class="qa3-note">이 기록에서는 QA 서버가 촬영한 화면을 다음 호출에서 실행 모델에 전달했습니다.</div>
</figure>

답을 고르기 위해 실행 모델을 호출한 시점부터 다음 화면 촬영을 마칠 때까지 한 문제당 **평균 5.99초**가 걸렸습니다. 실행 모델의 응답을 기다리는 시간과 클릭 후 고정 대기 시간을 합치면 전체의 약 81%였습니다.

<figure class="qa3" markdown="0">
  <figcaption>한 문제당 평균 5.99초 · 작업별 비중</figcaption>
  <div class="q3-wait">대기 4.86초 · 약 81%</div>
  <div class="q3-breakdown" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="q3-key">
    <span>실행 모델 응답 대기<b>2.84초</b>47.5%</span>
    <span>클릭 후 고정 대기<b>2.02초</b>33.7%</span>
    <span>클릭 도구 실행<b>1.09초</b>18.2%</span>
    <span>화면 촬영<b>0.04초</b>0.6%</span>
  </div>
  <div class="qa3-note">여러 차례의 검수에서 선택형 문제 풀이 구간을 총 51회 측정하고, 전체 측정 시간에서 각 작업이 차지하는 비율을 구했습니다. 이때 실행 모델의 응답을 기다린 시간은 전체 측정 시간에서 나머지 세 작업에 걸린 시간을 빼서 추정했습니다. 클릭 후 고정 대기 시간은 대기 도구의 실행 시간을 기준으로 삼았기 때문에 실제 화면이 전환되는 데 걸린 시간과는 다를 수 있습니다.</div>
</figure>

당시 실행 모델의 기본 호출 한도는 검수 한 번에 60회였고, 마지막 한 번은 결과 정리용으로 남겨 뒀습니다. 실행 모델이 한 번에 여러 동작을 요청할 수도 있어 문제마다 호출 횟수가 같지는 않습니다. 다만 위 기록처럼 두 번씩 호출하면 30번째 답을 클릭한 뒤에는 화면 촬영을 요청할 기회가 남지 않습니다.

<figure class="qa3" markdown="0">
  <figcaption>호출 한도 60회 · 한 문제에 두 번씩 호출하는 경우</figcaption>
  <div class="q3-allocation"><span>풀이 <b>59회</b></span><span>결과 정리 <b>1회</b></span></div>
  <div class="q3-budget" aria-hidden="true">{% for n in (1..60) %}<i></i>{% endfor %}</div>
  <div class="q3-flow">
    <div><b>1번 문제</b><span>1~2번째 호출<br>클릭 → 촬영</span></div>
    <div><b>… 29번 문제</b><span>57~58번째 호출<br>클릭 → 촬영</span></div>
    <div class="q3-model"><b>30번 문제</b><span>59번째 호출<br>클릭</span></div>
    <div class="q3-warn"><b>60번째 호출</b><span>결과 정리 전용<br>촬영 불가</span></div>
  </div>
  <div class="qa3-note">한 칸은 실행 모델 호출 한 번입니다. 풀이에 59회를 모두 써도 30번째 답을 클릭한 뒤 촬영을 요청할 수 없습니다.</div>
</figure>

## 2. 에이전트가 모든 문제를 직접 풀어야 할까?

호출 한도를 높이면 더 많은 문제를 풀 수 있지만, 실행 모델을 더 자주 호출할수록 응답을 기다리는 시간과 비용도 늘어납니다. 클릭과 촬영을 한 번에 요청하거나 고정 대기를 줄여도 풀어야 할 문제가 많을수록 같은 동작을 더 많이 반복해야 합니다.

그런데 [1장에서 예로 든 기획자](#1-과제-검수는-왜-오래-걸리고-중간에-멈췄을까)가 확인하고 싶었던 건 마지막 답을 제출한 직후의 완료 안내였습니다.

그렇다면 에이전트가 첫 문제부터 하나씩 풀어야 할 필요가 있을까요?

{% capture trail %}<div class="q3-trail" aria-hidden="true">{% for n in (1..16) %}<i>{{ n }}</i>{% endfor %}</div>{% endcapture %}
<figure class="qa3" markdown="0">
  <figcaption>검수 요청별로 직접 확인하는 문제</figcaption>
  <div class="q3-range"><b>문제마다 채점 표시와 화면 전환을 확인</b>{{ trail }}1번부터 16번까지 모두 학습 화면에서 확인</div>
  <div class="q3-range q3-prefix"><b>마지막 답을 제출한 직후의 완료 안내를 확인</b>{{ trail }}1~15번은 미리 처리 가능 · 16번은 학습 화면에서 제출</div>
  <div class="qa3-note">사선은 미리 처리할 수 있는 문제, 파란 테두리는 직접 확인할 문제입니다.</div>
</figure>

이 차이에서 출발해 가설을 세웠습니다.

> 마지막 답을 제출한 직후의 화면만 확인하면 되는 과제라면, 앞부분을 미리 처리해 실행 모델 호출 횟수와 실행 시간을 줄일 수 있을 것이다. 그러면 문제가 많은 과제에서도 시간이나 호출 한도에 걸려 검수가 중간에 멈추는 일이 줄어들 것이다.

<span id="3-어디까지-미리-처리하고-어디부터-직접-확인해야-할까" aria-hidden="true"></span>

<span id="3-반복-작업을-대신하는-도구를-어떻게-만들었을까" aria-hidden="true"></span>

## 3. 반복 작업을 어떻게 QA 서버에 맡겼을까?

16문제짜리 과제에서 마지막 답을 제출한 직후의 완료 안내를 확인하려면 앞의 15문제를 미리 풀어 둬야 합니다. 수학 학습 서비스에는 풀이 기록을 저장하는 API가 있어, 학습 화면을 조작하지 않고도 각 문제를 정답으로 기록할 수 있었습니다.

그렇다면 이 API를 실행 모델이 사용할 수 있는 도구로 만들어 주면 어떨까요?

한 번에 한 문제의 풀이 기록을 저장하는 도구를 만든다면 실행 모델은 앞의 15문제를 처리하기 위해 같은 도구를 15번 요청해야 합니다. 화면을 직접 조작하는 과정은 사라지지만, 여전히 실행 모델에 반복 작업을 맡기는 셈입니다.

그런데 다음에 풀 문제가 무엇인지, 풀이 기록이 정상적으로 저장됐는지는 QA 서버가 학습 서버에 요청해 직접 확인할 수 있습니다. 어디까지 풀어 둘지만 정해져 있다면 매번 실행 모델의 판단을 받을 필요가 없었습니다.

그래서 실행 모델이 한 번만 요청하면 QA 서버가 지정된 범위까지 풀이 기록을 차례로 저장하는 **준비 도구**를 만들었습니다.

<span id="실행-모델은-준비-도구를-어떻게-호출할까" aria-hidden="true"></span>

### 준비 도구를 한 번 호출하면 어떤 일이 일어날까?

[2편에서 소개한 클릭 도구](/ai/qa-agent-tool-2/#3-에이전트는-어떻게-스스로-검수를-수행할까)와 마찬가지로 QA 서버에 풀이 기록을 저장하는 함수를 만들고, 실행 모델에 도구의 이름과 설명, 입력 형식을 알려 줬습니다. 당시 과제 풀이에 사용한 도구 정의에서 이 세 항목을 추리면 다음과 같습니다.

```ts
const tool = {
  name: 'math_prepare',
  description:
    '승인된 본학습 진도만 ' +
    '전부 정답으로 준비한다. ' +
    '로그인한 메인에서 ' +
    '단독으로 한 번 호출하고 ' +
    '반환된 종료 지점을 확인한다.',
  input_schema: {
    type: 'object',
    properties: {},
    additionalProperties: false,
  },
};
```

Claude에 도구를 등록할 때는 `input_schema`에 도구가 받을 수 있는 입력의 형식을 정의합니다. 이때 JSON 데이터의 구조와 제약 조건을 정의하는 표준인 [JSON Schema](https://json-schema.org/understanding-json-schema/reference/object)를 사용합니다.

위 코드에서 `properties`는 도구가 받을 입력 항목을 정의하는 부분이고, `additionalProperties`는 여기에 정의하지 않은 항목도 허용할지 결정합니다.

준비 도구는 `properties`를 비워 두고 `additionalProperties`를 `false`로 설정했기 때문에 입력 형식에 맞는 값은 빈 객체(`{}`)뿐입니다.

실행 모델이 `math_prepare`를 요청하면 QA 서버는 학습 서버에서 다음에 처리할 문제를 조회하고, 정답으로 기록한 뒤에는 실제로 저장됐는지 다시 조회합니다. **이 과정에서 API를 여러 번 호출하더라도 실행 모델을 추가로 호출할 필요는 없습니다.**

<figure class="qa3" markdown="0">
  <figcaption>준비 도구 한 번으로 앞의 15문제를 저장하는 과정</figcaption>
  <div class="q3-flow">
    <div class="q3-model"><b>실행 모델</b><span><code class="q3-input">math_prepare({})</code> 요청</span></div>
    <div><b>QA 서버</b>현재 과제와 진행 상태 조회</div>
  </div>
  <div class="q3-loop">
    <b>QA 서버 ↔ 학습 서버</b><span>1~15번까지 반복</span>
    <div class="q3-flow">
      <div><b>범위 확인</b>다음 문제와 종료 지점 비교</div>
      <div><b>정답 기록</b>범위 안이면 저장</div>
      <div><b>저장 확인</b>결과를 다시 조회</div>
    </div>
    <div class="q3-return" aria-hidden="true"></div>
  </div>
  <div class="q3-flow">
    <div><b>QA 서버 · 16번 직전</b>처리 결과와 학습 화면 경로 반환</div>
    <div class="q3-model"><b>실행 모델 · 다음 호출</b>결과를 받고 학습 화면 열기 요청</div>
  </div>
  <div class="qa3-note">반복 과정은 줄여서 표시했습니다. 저장이 끝날 때까지 실행 모델은 추가로 호출되지 않습니다.</div>
</figure>

그런데 실행 모델이 어떤 과제를 몇 번째 문제까지 풀어 둘지 알려 주지 않는다면, QA 서버는 **어떤 과제를 어디까지 미리 처리해야 하는지** 어떻게 알 수 있을까요?

<span id="4-어떤-화면을-확인해야-통과로-인정할-수-있을까" aria-hidden="true"></span>
<span id="같은-함수에서-검사할-화면을-어떻게-구분할까" aria-hidden="true"></span>

<span id="4-에이전트는-언제-준비-도구를-사용해야-할까" aria-hidden="true"></span>

<span id="4-검수해야-할-장면을-건너뛰지-않으려면-어떻게-해야-할까" aria-hidden="true"></span>

## 4. 검수해야 할 장면을 놓치지 않으려면?

준비 도구를 사용하면 수십 문제를 화면에서 하나씩 풀지 않아도 됩니다. 그런데 앞서 기획자가 요청한 검수에서 16문제를 모두 준비 도구로 처리하면 어떻게 될까요?

과제는 완료되겠지만 마지막 답을 제출하는 순간을 학습 화면에서 확인할 수 없게 됩니다. 기획자가 확인하고 싶었던 완료 안내가 실제로 떴는지도 알 수 없습니다.

따라서 준비 도구를 사용하기 전에 검수 요청에 따라 어디까지 미리 처리해도 되는지 결정해야 했습니다.

<span id="어디까지-미리-처리해도-될까" aria-hidden="true"></span>

### 대화 모델은 어떤 기준으로 준비 범위를 정할까?

[2편](/ai/qa-agent-tool-2/#1-검수-과정에서-무엇을-에이전트에게-맡길까)에서 살펴봤듯이 사용자의 요청을 이해하고 검수 계획을 세우는 역할은 대화 모델이 담당합니다. 그래서 대화 모델이 검수 계획을 세울 때 학습 화면에서 직접 확인해야 하는 장면을 먼저 파악하고, 그에 따라 어디까지 미리 처리할지도 정하도록 했습니다.

<figure class="qa3" markdown="0">
  <figcaption>검수 계획에 지정하는 준비 범위</figcaption>
  <div class="q3-range q3-all"><b>과제를 통과한 상태로 만들어 줘</b>{{ trail }}전체 준비</div>
  <div class="q3-range q3-prefix"><b>마지막 답 제출 직후 완료 안내가 뜨는지 봐 줘</b>{{ trail }}앞의 15문제만 준비</div>
  <div class="q3-range"><b>모든 문제의 채점 표시를 확인해 줘</b>{{ trail }}처음부터 화면에서 확인</div>
  <div class="qa3-note">사선으로 표시한 문제는 API로 처리하므로 해당 문제의 채점 표시와 화면 전환은 검수할 수 없습니다.</div>
</figure>

기획자가 마지막 답을 제출한 직후의 완료 안내를 확인해 달라고 요청했다면, 대화 모델은 앞의 15문제를 미리 처리하고 마지막 문제만 학습 화면에서 직접 푸는 계획을 세웁니다.

이때 앞의 15문제는 모두 정답으로 기록되며, 해당 문제의 채점 결과나 화면 전환은 검수하지 않습니다. 기획자가 이 사실을 알고 계획을 승인할 수 있도록 [검수 계획 카드](/ai/qa-agent-tool-2/#검수를-시작하기-전에-왜-계획을-승인받을까)에 미리 처리할 범위와 생략되는 검수 내용을 표시했습니다.

<figure class="qa3 q3-card" markdown="0">
  <figcaption>검수 계획 카드 · 승인 전 안내</figcaption>
  <img src="/assets/images/posts/qa3-plan.png" alt="마지막 문제를 제출하면 완료 안내가 떠야 한다는 기대 결과와 API로 처리한 구간은 화면과 채점을 검증하지 않는다는 알림, 승인하고 실행 버튼 · 전체 화면 보기">
  <div class="qa3-note">저장된 검수 계획을 당시 버전의 QA 도구에서 승인 전 상태로 열어 캡처했습니다. 이 과제에서 ‘마지막 프레임’은 마지막 문제를 뜻합니다.</div>
</figure>

<span id="실행-모델이-도구를-호출할-때-준비-범위를-바꿀-수-있을까" aria-hidden="true"></span>

<span id="실행-모델이-승인된-범위를-벗어나면-어떻게-할까" aria-hidden="true"></span>

### 실행 모델이 승인된 범위를 바꾸지 못하게 하려면?

기획자가 앞의 15문제만 미리 처리하는 계획을 승인했더라도, 실행 모델이 준비 도구를 호출할 때 처리할 범위를 직접 지정할 수 있다면 마지막 문제까지 처리해 버릴 가능성이 있습니다.

그래서 QA 서버가 실행 모델에 준비 도구를 제공할 때부터 기획자가 승인한 범위까지만 처리할 수 있도록 만들었습니다. 실제로 도구 목록을 구성하는 코드를 간추리면 다음과 같습니다.

```ts
if (run.preparation) {
  const { tool } = mathPreparation(
    session,
    run.preparation,
    signal,
  );

  tools.push(tool);
}
```

`run.preparation`에는 기획자가 승인한 검수 계획에서 어떤 과제를 어디까지 미리 처리할지가 담겨 있습니다. QA 서버는 이 값을 전달해 준비 도구를 생성합니다.

3장에서 실행 모델이 `math_prepare({})`처럼 아무런 값도 전달하지 않고 준비 도구를 호출할 수 있었던 이유가 여기에 있습니다. 도구를 생성할 때 이미 처리할 과제와 범위가 정해져 있기 때문입니다.

실행 모델이 임의로 처리 범위를 지정하거나 같은 검수에서 준비 도구를 다시 요청하면 QA 서버가 이를 거절합니다. 모든 문제의 채점 결과를 확인해야 하는 검수처럼 미리 처리할 문제가 없다면 처음부터 실행 모델에 준비 도구를 제공하지 않습니다.

<span id="5-준비-도구를-쓰면-모델-호출-횟수와-실행-시간은-얼마나-줄어들까" aria-hidden="true"></span>

<span id="5-준비-도구를-쓰면-실행-모델-호출-횟수와-전체-실행-시간은-얼마나-줄어들까" aria-hidden="true"></span>

## 5. 준비 도구로 실행 시간과 모델 호출 횟수를 얼마나 줄였을까?

[1장에서 예로 든 기획자](#1-과제-검수는-왜-오래-걸리고-중간에-멈췄을까)의 요청을 에이전트에게 맡겨 봤습니다.

> 마지막 답을 제출한 직후 완료 안내가 뜨는지 확인하고 그 장면을 녹화해 줘.

에이전트가 학습 화면에서 첫 문제부터 풀었을 때와 준비 도구로 앞부분을 처리하고 마지막 문제만 직접 풀었을 때, 실행 모델 호출 횟수와 전체 실행 시간이 얼마나 달라지는지 비교했습니다.

개발 환경에서 같은 버전의 시제품과 같은 실행 모델로 과제마다 두 방식을 다섯 번씩 실행했습니다. 매번 같은 검수용 계정을 과제 시작 전 상태로 되돌렸습니다. 준비 도구 사용 여부는 계획에 미리 지정했으므로 대화 모델이 준비 범위를 알맞게 정하는지는 평가하지 않았습니다.

<figure class="qa3" markdown="0">
  <figcaption>16문제 과제 · 두 방식의 측정 구간</figcaption>
  <div class="q3-test">
    <div><b>측정 시작</b>브라우저 열기 · 로그인</div>
    <div class="q3-branches">
      <div><b>처음부터 풀이</b>1~15번 화면에서 풀이</div>
      <div class="q3-model"><b>준비 도구 사용</b>1~15번 API로 처리</div>
    </div>
    <div><b>공통 검수</b><span>16번 답 제출 후 완료 안내 확인</span></div>
    <div><b>측정 종료</b>녹화 저장 완료</div>
  </div>
  <div class="qa3-note">16문제 과제 예시 · 방식별 5회 · 최대 60회 호출 · 검수 시간 제한 5분<br>42문제 과제에서는 앞의 41문제를 처리하는 방식만 달리했습니다.</div>
</figure>

검수가 중간에 멈춘 경우에도 결과를 받기까지 걸린 시간을 반영하려고 **시간 제한에 걸리거나 오류로 끝난 실행도 모두 포함했습니다.** 실행 기록과 녹화 영상을 대조해 완료 안내가 실제로 떴는지와 에이전트가 어떤 판정을 돌려줬는지도 따로 확인했습니다.

<span id="16문제-과제에서-결과를-받기까지-얼마나-걸렸을까" aria-hidden="true"></span>

### 16문제 과제에서는 실행 시간이 얼마나 줄었을까?

16문제짜리 과제에서 앞의 15문제를 준비 도구로 처리했더니 다섯 번 모두 처음부터 풀었을 때보다 실행 모델을 적게 호출했고 전체 실행 시간도 짧았습니다.

<figure class="qa3" markdown="0">
  <figcaption>16문제 과제 · 실행 시간과 모델 호출 횟수</figcaption>
  <div class="q3-dots">
    <div><span></span><b>● 준비 도구</b><small><span>0초</span><span>110초</span><span>220초</span></small><b>처음부터 풀이 ●</b></div>
    <div><span>1차</span><b>51.18초 · 12회</b><i aria-hidden="true" style="--from:23.26%;--to:63.81%"></i><b>140.37초 · 22회</b></div>
    <div><span>2차</span><b>42.69초 · 11회</b><i aria-hidden="true" style="--from:19.41%;--to:57.21%"></i><b>125.87초 · 19회</b></div>
    <div><span>3차</span><b>33.44초 · 8회</b><i aria-hidden="true" style="--from:15.20%;--to:73.36%"></i><b>161.40초 · 24회</b></div>
    <div><span>4차</span><b>31.56초 · 8회</b><i aria-hidden="true" style="--from:14.34%;--to:57.46%"></i><b>126.42초 · 20회</b></div>
    <div><span>5차</span><b>29.63초 · 9회</b><i aria-hidden="true" style="--from:13.47%;--to:95.13%"></i><b>209.29초 · 38회</b></div>
  </div>
  <div class="q3-summary">
    <div><b>방식별 중앙값</b><b>처음부터 풀이</b><b>준비 도구</b></div>
    <div><span>실행 시간 <small>76.2% 감소</small></span><b>140.37초</b><b>33.44초</b></div>
    <div><span>모델 호출 <small>59.1% 감소</small></span><b>22회</b><b>9회</b></div>
    <div><span>비용 추정치 <small>68.6% 감소</small></span><span>$0.01834</span><span>$0.00576</span></div>
  </div>
  <div class="qa3-note">점은 각 실행에 걸린 시간을 나타냅니다. 준비 도구를 실행한 시간도 포함했습니다. 비용은 실행 모델의 토큰 사용량과 당시 단가로 추정했습니다.<br>준비 도구를 사용한 한 차례의 검수에서는 완료 안내가 표시됐지만 에이전트가 이를 잘못 판정했습니다.</div>
</figure>

[1장에서 살펴본 실행 로그](#1-과제-검수는-왜-오래-걸리고-중간에-멈췄을까)에서는 한 문제에 걸린 시간의 약 81%를 실행 모델 응답 대기와 클릭 후 고정 대기에 썼습니다. 준비 도구가 앞의 15문제를 API로 처리하는 동안에는 문제마다 실행 모델의 답을 기다리거나 클릭 후 화면을 촬영하기 위해 대기할 필요가 없었습니다.

<span id="42문제-과제에서도-5분-안에-결과를-받을-수-있었을까" aria-hidden="true"></span>

### 42문제 과제에서도 5분 제한을 피할 수 있었을까?

42문제짜리 과제에서도 같은 기준으로 시간과 호출 횟수를 쟀습니다.

준비 도구로 앞의 41문제를 처리하니 다섯 번 모두 45초 안에 실행이 끝났고 실행 모델을 10~11회 호출했습니다. 처음부터 풀었을 때는 세 번이 5분 제한에 걸렸고, 한 번은 결과를 정리하던 중 오류로 끝났습니다.

<figure class="qa3" markdown="0">
  <figcaption>42문제 과제 · 실행 시간과 모델 호출 횟수</figcaption>
  <div class="q3-dots">
    <div><span></span><b>● 준비 도구</b><small><span>0초</span><span>160초</span><span>320초</span></small><b>처음부터 풀이 ●</b></div>
    <div><span>1차</span><b>41.22초 · 10회</b><i aria-hidden="true" style="--from:12.88%;--to:93.39%"></i><b>298.86초 · 48회</b></div>
    <div><span>2차</span><b>34.58초 · 11회</b><i aria-hidden="true" style="--from:10.81%;--to:75.86%"></i><b>242.74초 · 60회</b></div>
    <div><span>3차</span><b>44.73초 · 11회</b><i aria-hidden="true" style="--from:13.98%;--to:93.91%"></i><b>300.50초 · 44회</b></div>
    <div><span>4차</span><b>33.87초 · 10회</b><i aria-hidden="true" style="--from:10.58%;--to:93.82%"></i><b>300.23초 · 49회</b></div>
    <div><span>5차</span><b>44.52초 · 10회</b><i aria-hidden="true" style="--from:13.91%;--to:93.88%"></i><b>300.41초 · 45회</b></div>
  </div>
  <div class="q3-summary">
    <div><b>방식별 중앙값</b><b>처음부터 풀이</b><b>준비 도구</b></div>
    <div><span>실행 시간 <small>86.3% 감소</small></span><b>300.23초</b><b>41.22초</b></div>
    <div><span>모델 호출 <small>79.2% 감소</small></span><b>48회</b><b>10회</b></div>
  </div>
  <div class="qa3-note">점은 각 실행에 걸린 시간을 나타냅니다. 녹화 저장을 마칠 때까지 측정해 실행 시간이 5분을 넘을 수 있습니다.</div>
</figure>

<span id="6-원하는-장면까지-도달하면-qa가-끝날까" aria-hidden="true"></span>

## 6. 우리 서비스에 맞는 QA 에이전트로

처음 QA 에이전트를 만들 때는 동료들이 검수하고 싶은 내용을 설명하면 에이전트가 스스로 검수 계획을 세우고, 실제 서비스를 조작하며 요청한 내용을 확인할 수 있도록 만드는 것만으로 충분하다고 생각했습니다.

막상 동료들이 사용하기 시작하니 미처 예상하지 못했던 불편함들이 하나둘씩 드러났습니다. 이번 글에서 소개한 과제 검수에 시간이 오래 걸리는 문제도 그중 하나였습니다.

문제의 원인을 분석하는 과정에서 에이전트가 반복해서 수행하는 작업 중 일부는 우리 서비스에서 이미 제공하고 있는 API를 활용하면 훨씬 효율적으로 처리할 수 있다는 걸 알게 됐습니다. 그렇게 준비 도구를 만들고, 검수 요청에 따라 에이전트가 이 도구를 활용할 수 있도록 개선했습니다.

이번 작업을 하면서 한 가지 생각이 들었습니다. 제가 개발자로서 알고 있는 서비스의 특성과 구현 방법을 활용해 에이전트에게 필요한 도구를 만들어 주고, 어떤 상황에서 그 도구를 사용하면 좋을지 알려 준다면 우리 서비스에 훨씬 더 적합한 QA 에이전트를 만들 수 있겠다는 생각이었습니다.

앞으로도 동료들이 에이전트를 사용하다 보면 제가 예상하지 못했던 불편함들이 계속해서 발견될 겁니다. 그때마다 원인을 분석하고, 해결 방법을 고민하고, 다시 동료들에게 피드백을 받는 과정을 반복하다 보면 **점차 우리 회사의 서비스와 업무 방식에 잘 맞는 QA 에이전트가 되어 가지 않을까 기대합니다.**
