---
header:
  teaser: /assets/images/posts/qa-agent-tool-2-v3.webp
  og_image: /assets/images/posts/qa-agent-tool-2-v3.webp
  og_image_alt: "돋보기를 든 살피가 열 개 중 세 개만 확인했는데도 ‘통과’가 표시된 화면을 바라봅니다."

title: "QA 에이전트에게 검수를 어디까지 맡길 수 있을까? (2)"
series: "AI 에이전트 QA 도구"
excerpt: "실행 모델은 열 개의 등급 중 일곱 개를 확인하지 못했다고 밝히고도 ‘통과’로 판정했습니다. 실행 모델이 검수 방법을 스스로 정하더라도 QA 서버가 누락을 찾아낼 수 있도록 역할을 나눈 과정을 소개합니다."

categories:
  - AI

tags:
  - AI
  - Backend
  - QA
  - AI Agent

toc_label: "QA 도구 2편"
toc: true
toc_sticky: true

permalink: /ai/qa-agent-tool-2/
date: 2026-12-13 12:00:00 +0900
last_modified_at: 2026-12-28

published: true
---

<link rel="stylesheet" href="/assets/css/qa2-code.css">
<link rel="stylesheet" href="/assets/css/qa2-grades.css">
<script defer src="/assets/js/qa2-grades.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

## 1. 열 개 중 세 개만 확인하고도 통과했습니다

[지난 글](/ai/qa-agent-tool-1/#qa-시간이-오히려-늘어난-경우도-있었습니다)에서 검수 시간을 줄이기 위해 만든 QA 에이전트를 소개했습니다. 동료가 채팅으로 확인할 내용을 알려 주면 **대화 모델**이 검수 계획을 세웁니다. 동료가 계획을 승인하면 **실행 모델**이 화면을 보고 다음 행동을 정하고, **QA 서버**가 요청에 따라 브라우저를 조작합니다.

<figure class="qg" data-motion="long" markdown="0">
  <figcaption>검수 요청부터 판정까지</figcaption>
  <div class="route">
    <b>동료</b>
    <div><span class="out" data-on="1">검수 요청 →</span><span class="back" data-on="1">← 계획 제안</span></div>
    <b>대화 모델</b>
  </div>
  <div class="down" data-on="2">↓　동료가 계획 승인</div>
  <div class="loop">
    <div class="route">
      <b data-on="3 5">실행 모델</b>
      <div><span class="out" data-on="3">조작 요청 →</span><span class="back" data-on="5">← 실행 결과</span></div>
      <b data-on="4">QA 서버</b>
    </div>
    <div class="browser" data-on="4">↕　브라우저 조작</div>
  </div>
  <div class="down" data-on="6">↓　실행 모델이 판정 제출</div>
  <div class="steps">
    <span>동료가 확인할 내용을 말하면 대화 모델이 계획을 제안합니다.</span>
    <span>동료가 계획을 승인하면 실행 모델이 검수를 시작합니다.</span>
    <span>실행 모델이 화면을 보고 QA 서버에 필요한 조작을 요청합니다.</span>
    <span>QA 서버가 브라우저에서 요청받은 작업을 수행합니다.</span>
    <span>실행 모델은 결과를 보고 필요하면 다음 조작을 요청합니다.</span>
    <span>검수를 마치면 실행 모델이 판정을 제출합니다.</span>
  </div>
</figure>

그런데 한 동료는 QA 에이전트에게 검수를 맡기고 나서 오히려 시간이 더 걸렸다고 했습니다. 일부 조건이 검수에서 빠진 탓에 실행 기록을 살펴보고 나머지는 직접 검수해야 했기 때문입니다.

저도 QA 에이전트를 평가하던 중 비슷한 문제를 발견했습니다.

> 수학 학습 서비스에서 체험회원 가입할 때 등급 선택이 정책대로 동작하는지 확인해 줘.

저희 서비스에서는 무료 체험을 시작할 때 출생연도에 따라 학습 등급을 추천합니다. 화면을 좌우로 넘기면 A부터 J까지 열 개의 등급 카드를 볼 수 있고, 추천 여부와 관계없이 원하는 등급을 선택할 수 있습니다.

<figure class="qg" markdown="0">
  <figcaption>체험 등급 선택 예시</figcaption>
  <div class="cards choice" aria-hidden="true">
    <span>←</span>
    <b class="picked">F</b>
    <b><small>추천</small>G</b>
    <b><small>추천</small>H</b>
    <span>→</span>
  </div>
  <div class="note">G와 H를 추천받아도 F를 선택할 수 있습니다. 빨간 테두리는 현재 선택한 등급을 뜻합니다.</div>
</figure>

대화 모델은 이 정책을 바탕으로 검수 계획을 세웠습니다. 그중에는 **A부터 J까지 열 개의 등급 카드를 하나씩 눌러 실제로 선택할 수 있는지 확인하는 일**도 포함돼 있었습니다.

그런데 계획을 승인하고 검수를 시작하자 실행 모델은 B, J, G 세 개만 확인하고 검수를 마쳤습니다. 나머지 일곱 개는 확인하지 못했다고 스스로 밝혔는데도 최종 판정은 **‘통과’**였습니다.

{% assign grades = "A,B,C,D,E,F,G,H,I,J" | split: "," %}
{% capture three %}<div class="tiles" aria-hidden="true">{% for g in grades %}<span{% if 'BJG' contains g %} class="checked"{% endif %}>{{ g }}</span>{% endfor %}</div>{% endcapture %}

<figure class="qg" data-motion="short" markdown="0">
  <figcaption>열 개를 모두 선택해 보기로 한 검수</figcaption>
  <div class="deck" aria-hidden="true">
    <div class="cards" data-show="1"><b>A</b><b>B</b><b>C</b></div>
    <div class="cards" data-show="2"><b>A</b><b class="picked">B</b><b>C</b></div>
    <div class="cards" data-show="3"><b>I</b><b class="picked">J</b></div>
    <div class="cards" data-show="4 5"><b>F</b><b class="picked">G</b><b>H</b></div>
  </div>
  <div class="label">지금까지 직접 선택한 등급</div>
  <div class="tiles" aria-hidden="true">
    <span>A</span><span class="checked" data-from="2">B</span><span>C</span><span>D</span><span>E</span>
    <span>F</span><span class="checked" data-from="4">G</span><span>H</span><span>I</span><span class="checked" data-from="3">J</span>
  </div>
  <div class="result warn" data-from="5">3 / 10 확인　·　실행 모델의 판정 <b>통과</b></div>
  <div class="steps">
    <span>계획에 포함된 등급은 A부터 J까지 열 개입니다.</span>
    <span>B를 선택했습니다. 아홉 개가 남았습니다.</span>
    <span>J를 선택했습니다. 여덟 개가 남았습니다.</span>
    <span>G까지 선택한 뒤 일곱 개를 남겨 두고 검수를 마쳤습니다.</span>
    <span>실행 모델은 미확인 등급을 보고하고도 통과로 판정했습니다.</span>
  </div>
  <div class="note">당시 검수 결과와 녹화 판독 기록을 바탕으로 재구성했습니다.</div>
</figure>

실행 모델은 어떤 등급을 확인하지 못했는지까지 알고 있었는데 왜 ‘통과’라고 판정했을까요?

## 2. 검수 기준을 더 명확하게 전달하면 해결될까?

처음에는 실행 모델에 내린 지시가 충분하지 않았다고 생각했습니다. 기존 프롬프트에는 확인한 것과 확인하지 못한 것을 나눠 적으라고 돼 있었습니다. 실행 모델은 일곱 개의 등급을 확인하지 못했다고 밝혔으니 이 지시를 지킨 셈입니다.

다만 필수 항목을 하나라도 확인하지 못했을 때 어떤 판정을 내려야 하는지는 정해 두지 않았습니다. 그렇다면 판정 기준까지 명확하게 알려 주면 문제가 해결되지 않을까요?

<figure class="qg" markdown="0">
  <figcaption>실행 모델의 프롬프트에 한 문장을 추가했습니다</figcaption>
  <div class="line"><b>기존 지시</b><span>확인한 것과 확인하지 못한 것을 나눠 적는다.</span></div>
  <div class="line good"><b>＋ 추가한 지시</b><span>필수 검증 항목 중 확인하지 못한 항목이 하나라도 있으면 통과로 판정하지 않는다.</span></div>
</figure>

이 문장 하나가 검수 결과에 어떤 영향을 주는지 확인하기 위해 이미 승인한 검수 계획 두 건을 그대로 사용했습니다. 두 계획에는 모두 열 개의 등급을 하나씩 선택해 보는 절차가 포함돼 있었습니다. 각 계획을 기존 프롬프트와 새 프롬프트로 세 번씩 실행했습니다.

녹화 영상에서 열 개의 등급을 모두 선택했는지, 일부만 선택하고도 실행 모델이 ‘통과’로 판정한 경우가 있는지 확인했습니다. 첫 비교에서는 잘못된 통과가 줄어든 것처럼 보여, 두 계획 중 하나를 골라 기존 지시와 새 지시로 세 번씩 더 실행했습니다.

<figure class="qg" markdown="0">
  <figcaption>프롬프트를 바꾸자 검수 결과도 달라졌을까?</figcaption>
  <div class="chart">
    <b>열 개 모두 선택</b><small>첫 비교 · 계획 두 건</small>
    <div>변경 전 <span aria-hidden="true">○○○○○○</span><strong>0 / 6회</strong></div>
    <div>변경 후 <span aria-hidden="true"><i>●●</i>○○○○</span><strong>2 / 6회</strong></div>
  </div>
  <div class="chart errors">
    <b>일부만 선택하고 통과</b><small>첫 비교 · 계획 두 건</small>
    <div>변경 전 <span aria-hidden="true"><i>●●●●●</i>○</span><strong>5 / 6회</strong></div>
    <div>변경 후 <span aria-hidden="true"><i>●●●</i>○○○</span><strong>3 / 6회</strong></div>
    <small>추가 비교 · 앞선 계획 중 한 건</small>
    <div>변경 전 <span aria-hidden="true"><i>●●</i>○</span><strong>2 / 3회</strong></div>
    <div>변경 후 <span aria-hidden="true"><i>●●●</i></span><strong>3 / 3회</strong></div>
  </div>
  <div class="note">채운 점은 해당 조건에 맞는 검수 횟수입니다. 점의 위치는 실행 순서와 무관합니다.</div>
</figure>

추가 비교에서는 새 지시를 줬는데도 세 번 모두 일부 등급만 선택한 채 통과했습니다. 적어도 이 문장만으로는 모든 등급을 확인하기 전에 통과하는 일을 막을 수 없었습니다.

여기서 한 가지 의문이 들었습니다. 실행 모델이 카드를 눌러 달라고 요청하면 브라우저에서 직접 누르는 쪽은 QA 서버입니다. 그렇다면 서버는 이미 어떤 등급을 확인했는지 알고 있지 않을까요?

실행 기록을 살펴보니 서버에는 클릭이 성공했다는 기록이 남아 있었습니다. 하지만 어떤 카드를 눌렀을 때 실제로 그 등급이 선택됐는지는 기록하지 않았습니다. 열 개를 다 확인했는지는 결국 실행 모델의 보고에 의존하고 있었습니다.

<figure class="qg" data-motion="short" markdown="0">
  <figcaption>서버에 ‘클릭 성공’만 남았다면?</figcaption>
  <div class="result" data-on="1">A가 선택된 상태에서 B 클릭</div>
  <div class="down" data-on="2">↓　서버 기록　<b>클릭 성공</b></div>
  <div class="pair">
    <div class="panel">
      <div class="cards"><b class="picked">A</b><b>B</b></div>
      <b data-from="3">A에 그대로 머묾</b>
    </div>
    <div class="panel">
      <div class="cards"><b data-pick="1 2">A</b><b data-pick="3" class="picked">B</b></div>
      <b data-from="3">B로 이동</b>
    </div>
  </div>
  <div class="steps">
    <span>두 화면 모두 처음에는 A가 선택돼 있습니다.</span>
    <span>두 경우 모두 B를 누르는 동작은 성공했습니다.</span>
    <span>클릭 기록만으로는 어느 화면에서 B가 선택됐는지 구분할 수 없습니다.</span>
  </div>
  <div class="note">클릭과 선택의 차이를 설명하기 위해 가정한 두 상황입니다.</div>
</figure>

이렇게 보니 해결할 문제가 두 가지였습니다. 먼저 **등급을 빠뜨리지 않고 선택할 방법**이 필요했습니다. 그래도 실행 모델이 도중에 검수를 마친다면 **확인하지 못한 등급이 남은 채로 통과하는 일**은 서버가 막을 수 있어야 했습니다.

<span id="1-검수-과정에서-무엇을-에이전트에게-맡길까" aria-hidden="true"></span>

<span id="3-에이전트에게-어디까지-맡겨야-할까" aria-hidden="true"></span>

## 3. 실행 모델과 QA 서버는 어떤 일을 나눠 맡을까?

등급 카드 열 개를 차례로 누르고 선택 상태가 바뀌는지 확인하는 일은 브라우저 자동화 테스트 코드로도 구현할 수 있습니다. 매번 같은 절차를 수행해야 하는 이번 검수에는 오히려 잘 맞는 방법이었습니다.

그렇다면 모든 검수를 이런 식으로 구현하면 어떨까요?

같은 화면이라도 오늘은 추천 등급에 표시되는 안내 문구를, 내일은 추천받지 않은 등급의 선택 여부를 확인하고 싶을 수 있습니다. 기존 테스트가 다루지 않는 요청이라면 제가 코드를 새로 작성한 뒤에야 검수를 시작할 수 있습니다.

<figure class="qg" markdown="0">
  <figcaption>같은 화면에서 무엇을 확인할까?</figcaption>
  <div class="pair stack">
    <div class="panel">
      <b>오늘은 추천 문구를 확인합니다</b>
      <div class="cards"><b>F</b><b><small class="focus">기초를 꼼꼼히 다져 봐요.</small>G</b></div>
      <div>추천받은 G에 안내 문구가 보이나요?</div>
    </div>
    <div class="panel">
      <b>내일은 선택 동작을 확인합니다</b>
      <div class="cards"><b class="picked">F</b><b><small>기초를 꼼꼼히 다져 봐요.</small>G</b></div>
      <div>추천받지 않은 F도 선택할 수 있나요?</div>
    </div>
  </div>
  <div class="note">같은 등급 선택 화면에서 확인하려는 부분을 각각 강조한 예시입니다.</div>
</figure>

평소 쓰는 말로 검수를 요청하면 실행 모델이 그때그때 화면을 보고 검수 방법을 정하도록 한 것도 이런 기다림을 줄이기 위해서였습니다. 이 장점을 유지하면서도 빠뜨린 항목을 걸러내려면 어떤 일을 서버가 맡아야 할지 정해야 했습니다.

<span id="검수를-시작하기-전에-왜-계획을-승인받을까" aria-hidden="true"></span>

<span id="어디까지-확인할지는-요청자와-정했습니다" aria-hidden="true"></span>

### 어디까지 확인할지는 동료와 정했습니다

가령 추천받지 않은 B등급을 눌렀더니 선택됐다고 해 보겠습니다. 이 결과만으로도 검수를 마칠 수 있을까요?

<figure class="qg" markdown="0">
  <figcaption>추천받지 않은 B등급 하나를 선택해 봤다면?</figcaption>
  <div class="tiles" aria-hidden="true">{% for g in grades %}<span{% if g == 'B' %} class="checked"{% endif %}>{{ g }}</span>{% endfor %}</div>
  <div class="pair stack">
    <div class="panel">추천 등급만 선택할 수 있나요?<div class="path good">아니요</div>B도 선택할 수 있었습니다.</div>
    <div class="panel">열 개 모두 선택할 수 있나요?<div class="path warn">아직 알 수 없습니다</div>나머지 아홉 개를 확인해야 합니다.</div>
  </div>
</figure>

같은 결과로도 질문에 따라 답할 수 있는 범위가 달라집니다. 그래서 대화 모델이 검수할 항목과 기대 결과를 계획으로 정리하면, 동료가 그 내용을 확인하고 승인하도록 했습니다.

<figure markdown="0">
  <img class="qa2-plan-card" src="/assets/images/posts/qa2-grade-plan.png" alt="2016년생 기준으로 등급만 확인하고 가입은 완료하지 말라는 요청입니다. 대화 모델이 작성한 계획에서 A부터 J까지 모든 카드를 하나씩 눌러 보는 단계와 가입 전에 멈추는 단계가 강조돼 있습니다.">
  <figcaption>당시 대화와 승인한 검수 계획을 간추려 QA 도구 화면에 재구성했습니다.</figcaption>
</figure>

이 계획을 승인하면 실행 모델은 화면을 보고 어떤 등급부터 누를지 정할 수 있지만, 열 개 중 세 개만 확인하고도 충분하다고 판단해서는 안 됩니다.

<span id="3-에이전트는-어떻게-스스로-검수를-수행할까" aria-hidden="true"></span>

### 어떤 작업에 전용 도구를 만들까?

실행 모델이 QA 서버에 호출을 요청할 수 있는 함수를 [**도구**](https://platform.claude.com/docs/ko/agents-and-tools/tool-use/overview)라고 합니다. 저는 브라우저 자동화 라이브러리인 Playwright로 화면 구조를 읽는 `look`과 버튼을 누르는 `click`을 직접 만들어 QA 서버에 등록했습니다.

두 도구는 등급 선택 화면 외에도 여러 화면에서 쓸 수 있어 이 글에서는 **범용 도구**라고 부르겠습니다. 예를 들어 예상하지 못한 안내가 나타나면 실행 모델은 `look`으로 안내를 읽고 어떤 버튼을 누를지 정한 뒤 `click`을 요청할 수 있습니다.

<figure class="qg" data-motion="long" markdown="0">
  <figcaption>범용 도구로 B등급 선택을 확인하는 과정</figcaption>
  <div class="actors"><b>실행 모델</b><b>QA 서버</b></div>
  <div class="exchange">
    <div class="send" data-on="1">look　화면 읽기</div>
    <div class="reply" data-on="2">B등급 버튼 정보</div>
    <div class="send" data-on="3">click　B등급 누르기</div>
    <div class="reply" data-on="4">클릭 성공</div>
    <div class="send" data-on="5">look　다시 읽기</div>
    <div class="reply" data-on="6">B등급 선택됨</div>
  </div>
  <div class="label">브라우저 화면</div>
  <div class="cards"><b data-pick="1 2 3">A<small>5까지의 수</small></b><b class="picked" data-pick="4 5 6">B<small>9까지의 수</small></b></div>
  <div class="steps">
    <span>실행 모델이 화면에 어떤 요소가 있는지 묻습니다.</span>
    <span>서버가 돌려준 화면 구조에서 B등급 버튼을 찾습니다.</span>
    <span>실행 모델이 B등급 버튼을 눌러 달라고 요청합니다.</span>
    <span>QA 서버가 버튼을 눌렀습니다. 실행 모델은 클릭 성공만 전달받습니다.</span>
    <span>실행 모델이 선택 표시가 바뀌었는지 확인하기 위해 화면을 다시 요청합니다.</span>
    <span>실행 모델이 새 화면에서 B등급의 선택 상태를 확인합니다.</span>
  </div>
</figure>

<div class="fold-card" markdown="1">
  <details markdown="1">
  <summary markdown="0" class="fold-card__summary">
    <span class="fold-card__row">
      <span class="fold-card__name"><code>look</code>과 <code>click</code>의 정의와 호출 예시 보기</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

**도구 정의**

QA 서버가 실행 모델에 전달한 두 도구의 정의를 간추리면 다음과 같습니다.

```json
[
  {
    "name": "look",
    "description": "화면 구조를 읽는다.",
    "input_schema": {
      "type": "object",
      "properties": {}
    }
  },
  {
    "name": "click",
    "description": "요소를 찾아 누른다.",
    "input_schema": {
      "type": "object",
      "properties": {
        "role": {"type": "string"},
        "name": {"type": "string"},
        "caption": {"type": "string"}
      },
      "required": ["caption"]
    }
  }
]
```

**호출 예시**

실행 모델은 먼저 입력값 없이 `look`을 요청합니다. 예시에는 도구 이름과 입력값만 남겼습니다.

```json
{ "name": "look", "input": {} }
```

QA 서버가 돌려준 화면 구조에서 B등급 버튼을 찾으면, 그 역할과 이름, 녹화용 자막(`caption`)을 담아 `click`을 요청합니다.

```json
{
  "name": "click",
  "input": {
    "role": "button",
    "name": "B등급 · 9까지의 수",
    "caption": "B등급 카드 선택"
  }
}
```

QA 서버가 Playwright로 버튼을 누르면 실행 모델은 다시 `look`을 요청해 B등급이 실제로 선택됐는지 확인합니다.

  </details>
</div>

반면 등급을 하나씩 빠짐없이 선택하는 일까지 실행 모델이 매번 판단해야 할 이유는 없었습니다. 출생연도가 바뀌면 추천 등급은 달라지지만, 전체 검수에서 A부터 J까지 각 카드를 눌러 선택이 바뀌는지 확인하는 절차는 같습니다.

저는 **같은 절차를 빠짐없이 반복해야 하고 성공 여부를 서버가 직접 확인할 수 있는 작업**에 전용 도구를 만들기로 했습니다.

<figure class="qg" data-motion="long" markdown="0">
  <figcaption>다음 카드는 누가 고를까?</figcaption>
  <div class="lane">
    <b>범용 도구　·　실행 모델이 매번 결정</b>
    <div class="rail"><span data-on="1">화면 읽기</span><span data-on="2">A 클릭</span><span data-on="2">다시 읽기</span><span data-on="3">B 클릭 …</span></div>
    <div class="returns">각 요청마다 QA 서버가 실행 결과를 돌려줍니다.</div>
  </div>
  <div class="lane">
    <b>전용 도구　·　QA 서버가 목록을 따라 확인</b>
    <div class="rail"><span data-on="4">A~J 요청</span><span class="batch" data-on="5">서버에서 선택 확인<br>A → B → … → J</span><span data-on="6">결과 반환</span></div>
    <div class="returns">QA 서버가 확인한 등급과 남은 등급을 한 번에 알려 줍니다.</div>
  </div>
  <div class="steps">
    <span>범용 도구를 쓸 때는 실행 모델이 화면에서 누를 카드를 찾습니다.</span>
    <span>A를 클릭한 뒤 화면을 다시 읽어 선택됐는지 확인합니다.</span>
    <span>다음 B를 고르고 같은 과정을 반복할지도 실행 모델이 정합니다.</span>
    <span>전용 도구에는 확인할 등급 목록을 한 번에 전달합니다.</span>
    <span>QA 서버가 목록에 있는 카드를 하나씩 누르고 선택 상태를 확인합니다.</span>
    <span>실행 모델은 서버가 확인한 결과를 바탕으로 다음 행동을 정합니다.</span>
  </div>
</figure>

물론 화면이나 정책이 바뀌면 전용 도구도 수정해야 합니다. 하지만 실행 모델이 모든 등급을 확인했는지 사람이 매번 다시 검수해야 한다면, 처음부터 QA 에이전트에게 검수를 맡긴 의미가 퇴색됩니다. 그래서 이 작업에는 유지보수 비용을 감수하더라도 전용 도구를 구현할 가치가 있다고 판단했습니다.

<span id="4-열-개를-모두-선택했다는-사실을-어떻게-확인할까" aria-hidden="true"></span>

## 4. 실행 모델이 내린 판정을 그대로 믿어도 될까?

전용 도구를 만들었지만 여전히 문제가 하나 남아 있었습니다. 실행 모델이 전용 도구를 호출할 때 일부 등급만 지정한 뒤 그대로 ‘통과’를 제출할 수도 있기 때문입니다.

<figure class="qg" data-motion="short" markdown="0">
  <figcaption>요청받은 세 개를 모두 확인하면 검수도 끝났을까?</figcaption>
  <div class="line" data-on="1"><b>실행 모델의 요청</b><span>B · J · G 선택 확인</span></div>
  <div class="line good" data-from="2"><b>전용 도구의 결과</b><span>3 / 3　요청받은 등급 모두 확인</span></div>
  <div data-from="3">
    <div class="label">동료가 승인한 범위와 대조</div>
    {{ three }}
    <div class="result warn">3 / 10 확인　·　일곱 개 미확인</div>
  </div>
  <div class="steps">
    <span>실행 모델이 세 개만 지정했다고 가정해 보겠습니다.</span>
    <span>전용 도구는 요청받은 세 개를 모두 확인했습니다.</span>
    <span>여기서 통과를 제출하면 승인한 범위 중 일곱 개가 빠집니다.</span>
  </div>
</figure>

그래서 QA 서버가 직접 검수 결과를 기록하고, 실행 모델이 내린 판정을 검증하도록 했습니다.

예를 들어 실행 모델이 B등급을 선택해 달라고 요청했는데 이미 B가 선택돼 있다면 어떨까요? 이대로 B를 눌러서는 원래 있던 선택 표시가 그대로 남은 건지, 실제로 버튼이 동작한 건지 구분하기 어렵습니다. 그래서 먼저 A를 선택한 뒤 B를 다시 누릅니다.

<figure class="qg" data-motion="short" markdown="0">
  <figcaption>QA 서버가 B등급을 확인했다고 기록하는 순간</figcaption>
  <div class="cards large">
    <b data-pick="2">A<small>5까지의 수</small></b>
    <b class="picked" data-pick="1 3 4">B<small>9까지의 수</small></b>
  </div>
  <div class="rail"><span data-on="1">이미 B</span><span data-on="2">A 선택</span><span data-on="3">B 선택</span><span data-on="4">유지 확인</span></div>
  <div class="deck">
    <div class="result" data-show="1 2 3">서버 기록　·　B 미확인</div>
    <div class="result good" data-show="4">서버 기록　·　✓ B 확인</div>
  </div>
  <div class="steps">
    <span>처음부터 B에 테두리가 있어도 직접 선택한 기록에는 넣지 않습니다.</span>
    <span>먼저 A를 눌러 선택 표시를 옮깁니다.</span>
    <span>B를 누른 뒤 선택 표시가 A에서 B로 옮겨 갔는지 확인합니다.</span>
    <span>잠시 뒤에도 B에 표시가 남아 있을 때만 B를 확인한 것으로 기록합니다.</span>
  </div>
  <div class="note">B가 이미 선택된 경우를 예로 들어 서버의 동작을 재구성했습니다.</div>
</figure>

이렇게 하면 실행 모델이 어떤 결과를 보고하더라도 QA 서버는 실제로 확인한 등급을 알 수 있습니다. 실행 모델이 ‘통과’를 제출하면 **QA 서버는 승인한 계획에서 확인하기로 한 열 개의 등급과 실제로 선택을 확인한 등급을 대조합니다.**

<figure class="qg" data-motion="long" markdown="0">
  <figcaption>세 개만 확인한 뒤 통과를 제출하면?</figcaption>
  <div data-on="1"><div class="label">승인 범위 A~J　·　선택을 확인한 등급 B, J, G</div>{{ three }}</div>
  <div class="result warn" data-on="2">A · C · D · E · F · H · I 누락　→　통과 거절</div>
  <div class="down" data-on="3">↓　실행 모델을 다시 호출할 여유가 있나요?</div>
  <div class="line warn" data-on="4"><b>기회가 없으면</b><span>확인 기록이 부족해 <b>판정 불가</b></span></div>
  <div class="line" data-on="5"><b>기회가 있으면</b><span>빠진 일곱 개를 알리고 <b>한 번 더 확인</b>할 기회 제공</span></div>
  <div class="down">↓　한 번 더 확인한 뒤 통과를 다시 제출하면?</div>
  <div class="pair">
    <div class="result good" data-on="6">모두 확인했다면<br><b>나머지 판정 조건 검사</b></div>
    <div class="result warn" data-on="7">누락이 남아 있다면<br><b>판정 불가</b></div>
  </div>
  <div class="steps">
    <span>서버가 통과 요청을 받으면 승인한 범위와 확인 기록을 대조합니다.</span>
    <span>일곱 개의 기록이 빠져 있어 통과를 받아들이지 않습니다.</span>
    <span>실행 모델을 다시 호출할 기회가 남았는지 확인합니다.</span>
    <span>기회가 없다면 누락이 남아 있으므로 판정 불가로 마칩니다.</span>
    <span>기회가 남았다면 빠진 등급을 알려 주고 검수를 한 번 더 이어가게 합니다.</span>
    <span>일곱 개를 모두 확인했다면 추천 등급 일치 여부 등도 검사합니다.</span>
    <span>끝내 누락을 채우지 못하고 다시 통과를 제출해도 판정 불가로 마칩니다.</span>
  </div>
</figure>

실행 모델이 끝내 빠진 등급을 확인하지 못한 채 ‘통과’를 제출하면 서버는 **판정 불가**로 처리합니다. 카드를 눌러도 선택되지 않는 걸 확인한 경우와, 아예 선택해 보지 않아 정상인지 알 수 없는 경우는 다르기 때문입니다.

<div class="fold-card" markdown="1">
  <details markdown="1">
  <summary markdown="0" class="fold-card__summary">
    <span class="fold-card__row">
      <span class="fold-card__name">등급별 선택 결과를 기록하고 누락을 검사하는 코드 보기</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

아래는 QA 서버가 한 번의 검수 동안 등급별 선택 결과를 기록하는 코드를 간추린 것입니다.

```typescript
const grades = 'ABCDEFGHIJ'
const confirmed = new Set<string>()

async function checkGrades(requested: string) {
  for (const grade of requested) {
    if (confirmed.has(grade)) continue

    await selectCard(session, grade)
    confirmed.add(grade)
  }
}

function missingGrades() {
  return [...grades].filter(grade => !confirmed.has(grade))
}
```

`selectCard`는 카드를 직접 누르기 전과 후의 선택 상태를 비교합니다. 다른 등급에서 해당 등급으로 선택이 바뀌고 그 상태가 유지돼야 함수가 성공합니다. 도중에 오류가 나면 그 아래의 `confirmed.add(grade)`는 실행되지 않습니다. 같은 등급을 여러 번 요청해도 이미 확인한 등급은 건너뜁니다.

`finish` 도구로 ‘통과’가 제출되면 QA 서버는 `missingGrades()`로 빠진 등급을 찾습니다.

  </details>
</div>

<span id="5-세-개만-확인하고-다시-통과를-요청해-봤습니다" aria-hidden="true"></span>

## 5. 처음과 같은 검수를 다시 요청해 봤습니다

처음처럼 B, J, G 세 개만 확인하고 ‘통과’를 제출하면 이번에는 QA 서버가 막을 수 있을까요? 실행 모델이 같은 실수를 반복할 때까지 기다리는 대신, 개발 환경에서 테스트 코드로 도구를 호출해 그 상황을 재현했습니다.

기존 서버에는 세 개만 선택했고 일곱 개는 확인하지 못했다는 요약과 함께 ‘통과’를 제출했습니다. 개선한 서버에서는 전용 도구로 B, J, G를 선택해 확인 기록을 남긴 뒤 같은 요약과 판정을 제출했습니다.

<div class="qg" data-motion="long" role="group" aria-label="테스트 코드로 통과 거절과 재확인을 검증한 결과" markdown="0">
  <div class="title">테스트 코드로 세 개만 확인한 상황을 재현한 결과</div>
  <div class="result" data-on="1">같은 보고와 판정 제출　·　3 / 10 확인, 통과</div>
  <div class="pair">
    <div class="panel" data-on="2"><b>기존 서버</b><div class="path warn">통과 수용</div>여기서 검수 종료</div>
    <div class="panel" data-on="3"><b>개선한 서버</b><div class="path warn">통과 거절</div>빠진 일곱 개 안내</div>
  </div>
  <div class="down" data-on="4">↓　테스트 코드가 A · C · D · E · F · H · I 추가 요청</div>
  <div class="tiles" aria-hidden="true">{% for g in grades %}<span class="checked"{% unless 'BJG' contains g %} data-from="5"{% endunless %}>{{ g }}</span>{% endfor %}</div>
  <div class="result good" data-from="6">10 / 10 확인　·　다시 제출한 통과 수용</div>
  <div class="steps">
    <span>두 서버에 같은 요약과 통과 판정을 제출했습니다.</span>
    <span>기존 서버는 제출된 통과를 그대로 받아들였습니다.</span>
    <span>개선한 서버는 누락된 일곱 개를 알려 주고 검수를 끝내지 않았습니다.</span>
    <span>테스트 코드가 서버에서 받은 목록을 그대로 전용 도구에 전달했습니다.</span>
    <span>일곱 개를 더 확인하자 서버에 열 개의 기록이 모두 남았습니다.</span>
    <span>테스트 코드가 통과를 다시 제출하자 이번에는 서버가 받아들였습니다.</span>
  </div>
</div>

이 테스트로 서버가 누락을 찾아내고 남은 검수를 이어갈 수 있다는 걸 확인했습니다. 다만 빠진 일곱 개를 다시 요청한 주체는 테스트 코드였습니다.

**그렇다면 처음에 했던 검수 요청을 실제 모델에 다시 보내면 어떤 결과가 나올까요?**

> 수학 학습 서비스에서 체험회원 가입할 때 등급 선택이 정책대로 동작하는지 확인해 줘.

개발 환경에서 같은 요청으로 대화를 다시 시작했습니다. 전체 등급을 확인하는 계획을 승인하자 실행 모델은 등급 선택 전용 도구에 처음부터 A~J 전체를 요청했습니다.

<figure class="qg" data-motion="long" markdown="0">
  <figcaption>같은 ‘통과’ 판정, 달라진 확인 기록</figcaption>
  <div class="lane" data-on="1">
    <b>처음 검수　·　B, J, G만 직접 선택</b>
    {{ three }}
    <div class="result warn">3 / 10 확인　·　실행 모델의 판정 <b>통과</b></div>
  </div>
  <div class="lane">
    <b>개선 후 다시 요청한 검수</b>
    <div class="rail"><span data-on="2">전체 요청</span><span data-on="3">선택 확인</span><span data-on="4">look</span><span data-on="5">판정 제출</span></div>
    <div class="tiles" aria-hidden="true">{% for g in grades %}<span class="checked" data-from="3">{{ g }}</span>{% endfor %}</div>
    <div class="result good" data-from="5">10 / 10 확인　·　실행 모델의 판정 <b>통과</b></div>
  </div>
  <div class="steps">
    <span>처음에는 일곱 개가 남은 상태에서 실행 모델이 통과를 제출했습니다.</span>
    <span>이번에는 실행 모델이 전용 도구에 열 개를 모두 요청했습니다.</span>
    <span>QA 서버가 각 카드를 직접 눌러 열 개 모두 선택이 바뀌는지 확인했습니다.</span>
    <span>실행 모델은 범용 도구인 look으로 마지막 화면을 살펴봤습니다.</span>
    <span>열 개를 모두 확인한 뒤에야 통과를 제출했습니다.</span>
  </div>
  <div class="note">처음 검수와 개선 후 다시 요청한 한 번의 실행 기록을 비교했습니다.</div>
</figure>

실행 모델은 전용 도구의 결과를 받은 뒤 범용 도구인 `look`으로 마지막 화면을 살펴보고 ‘통과’를 제출했습니다. 처음과 같은 판정이었지만 이번에는 **판정을 내리기 전에 A부터 J까지 모두 선택해 봤다는 사실**을 서버 기록으로 확인할 수 있었습니다.

<span id="6-검수-요청이-달라질-때마다-전용-도구를-만들어야-할까" aria-hidden="true"></span>

<span id="6-전용-도구가-없는-검수는-어떻게-검증할까" aria-hidden="true"></span>

## 마치며

제가 QA 에이전트를 만들면서 지키고 싶었던 건 **실행 모델이 화면을 보고 검수 방법을 스스로 정할 수 있는 자율성**이었습니다. 브라우저를 조작하는 순서까지 제가 미리 코드로 정해 둔다면, 그 순서로는 확인할 수 없는 요청이 들어올 때마다 동료가 다시 개발을 기다려야 합니다.

그런데 실행 모델이 검수 방법을 자유롭게 선택할 수 있다면, 동료는 무엇을 보고 결과를 믿을 수 있을까요? 저는 검수를 시작하기 전에 무엇을 확인할지 함께 정하고, 검수가 끝났을 때 그 판단을 뒷받침할 기록이 남도록 각자의 역할을 나눴습니다.

| 시점 | 주체 | 맡은 일 |
| --- | --- | --- |
| 검수 준비 | 개발자 | 반복할 작업을 선별해 전용 도구를 만들고 QA 서버에 등록합니다. |
| 계획 수립 | 대화 모델 | 동료에게 빠진 조건을 묻고 검수 항목과 기대 결과를 정리합니다. |
| 계획 승인 | 동료 | 검수 목적에 맞게 범위와 기대 결과를 확인하고 승인합니다. |
| 검수 진행 | 실행 모델 | 화면을 보고 도구와 실행 순서를 정합니다. |
| 도구 실행 | QA 서버 | 브라우저를 조작하고 직접 확인한 결과를 기록합니다. |
| 판정 제출 | 실행 모델 | 실행 결과를 해석해 판정을 제출합니다. |
| 판정 검증 | QA 서버 | 직접 확인할 수 있는 항목에 대해 승인한 범위와 기록을 대조해 누락을 검사합니다. |

화면에 따라 다음 행동이 달라지는 일은 실행 모델이 범용 도구를 골라 처리하도록 했습니다. 저는 **같은 절차를 빠짐없이 반복해야 하고 QA 서버가 성공 여부를 직접 확인할 수 있는 작업**에만 전용 도구를 추가했습니다. 한 번 만들어 둔 도구는 다른 검수에서 같은 작업이 필요할 때도 그대로 쓸 수 있습니다.

이렇게 역할을 나누면 실행 모델은 상황에 맞춰 자율적으로 행동하고 동료는 개발자가 매번 개입하지 않아도 검수 결과를 믿고 다음 일을 진행할 수 있습니다.

**에이전트에게 무엇을 맡기고 어떻게 맡길지를 설계하면, 에이전트의 QA도 믿을 수 있는 검증 단계가 될 수 있다는 것을 배웠습니다.**
