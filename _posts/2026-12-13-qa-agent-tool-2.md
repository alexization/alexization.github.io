---
header:
  teaser: /assets/images/posts/qa-agent-tool-2-v2.webp
  og_image: /assets/images/posts/qa-agent-tool-2-v2.webp
  og_image_alt: "살피 머리 위에 물음표가 떠 있고, 커서가 ‘로그인 실패’ 팝업의 ‘확인’ 버튼을 누른다."

title: "QA 에이전트에 검수를 어디까지 맡길 수 있을까? (2)"
series: "AI 에이전트 QA 도구"
excerpt: "QA 에이전트에게 무엇을 확인할지만 알려 주면 검수 방법은 스스로 정하게 하고 싶었습니다. 로그인 실패 팝업을 예로 들어 어떤 판단을 에이전트에게 맡겼고, QA 서버가 그 판단의 근거를 어떻게 검증했는지 소개합니다."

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
last_modified_at: 2026-12-27

published: true
---

<link rel="stylesheet" href="/assets/css/qa2-code.css">
<link rel="stylesheet" href="/assets/css/qa2-figures.css">
<script defer src="/assets/js/qa2-figures.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

저희 팀에서는 기획자, 디자이너, 연구원이 QA를 나눠서 합니다. 제가 동료에게 로그인 기능 검수를 부탁한다면 이렇게 말할 겁니다.

> 등록되지 않은 회원 정보로 로그인을 시도했을 때 실패 안내가 나타나는지, 팝업을 닫은 뒤에도 로그인 화면에 머무르는지 확인해 주세요.

이때 회원 번호를 어느 칸에 입력하고 어떤 버튼을 눌러 팝업을 닫을지까지 설명할 필요는 없습니다. 화면을 보면 알 수 있는 일이니까요.

[지난 글](/ai/qa-agent-tool-1/)에서 소개한 QA 에이전트에게도 이렇게 검수를 맡기고 싶었습니다. 그런데 에이전트가 스스로 검수 방법을 정한다면, 마지막에 ‘통과’라는 답을 받았을 때 **무엇을 근거로 그 판단을 믿을 수 있을까요?**

<span id="5-동료와-ai-qa-서버는-각각-무엇을-책임지도록-했을까" aria-hidden="true"></span>

<span id="1-동료와-ai-qa-서버는-각각-무엇을-책임져야-할까" aria-hidden="true"></span>

<span id="1-동료와-llm-qa-서버는-각각-무엇을-책임져야-할까" aria-hidden="true"></span>
<span id="1-검수-계획과-실행-기록은-누가-맡을까" aria-hidden="true"></span>

## 1. 검수 과정에서 무엇을 에이전트에게 맡길까?

앞선 요청은 브라우저 자동화 테스트 코드로도 처리할 수 있습니다. 등록되지 않은 회원 정보로 로그인을 시도하고, 실패 안내가 나타나는지 검사한 뒤 팝업을 닫고 로그인 입력칸이 남아 있는지 확인하면 됩니다.

그런데 같은 로그인 기능을 검수해도 실패 안내 문구만 확인하면 될 때가 있고, 팝업을 닫은 뒤의 화면까지 봐야 할 때도 있습니다. 요청이 달라질 때마다 제가 테스트 코드를 새로 작성해야 한다면 그만큼 검수 시작이 늦어집니다.

두 요청에서 **로그인을 시도하는 절차는 같고, 그 뒤에 확인할 내용은 다릅니다.** 그래서 회원 번호와 이름을 입력하고 로그인 버튼을 누르는 일은 QA 서버에 전용 함수로 구현했습니다. 로그인 결과로 어떤 화면이 나타났는지 살펴보고 요청에 따라 다음 행동을 고르는 일은 에이전트에게 맡겼습니다.

그렇다면 에이전트는 실패 안내를 읽고 검수를 마쳐도 되는지, 팝업을 닫고 다음 화면까지 봐야 하는지 어떻게 알 수 있을까요?

저는 QA 에이전트를 만들 때 대규모 언어 모델인 Claude에 두 가지 역할을 맡겼습니다.

**대화 모델**은 요청자와 대화하며 무엇을 확인할지 검수 계획으로 정리합니다. 요청자가 계획을 승인하면 **실행 모델**은 그 계획과 실제 화면을 보고 QA 서버에 필요한 조작을 요청합니다. 서버는 브라우저를 조작하고 그 결과를 기록해 실행 모델에 돌려줍니다.

<span id="동료는-무엇을-확인할지-결정합니다" aria-hidden="true"></span>
<span id="ai는-어떻게-검수할지-결정하고-화면을-해석합니다" aria-hidden="true"></span>
<span id="qa-서버는-도구를-실행하고-판정의-근거를-검사합니다" aria-hidden="true"></span>

<figure class="qa2" markdown="0">
  <figcaption>로그인 실패 안내를 검수할 때의 역할 분담</figcaption>
  <div class="qa2-map">
    <div><span>어디까지 확인할까?</span><span><b>검수 요청자</b><br>팝업을 닫은 뒤까지 확인하는 계획을 승인</span></div>
    <div><span>무엇을 계획에 담을까?</span><span><b>대화 모델</b><br>실패 안내와 팝업을 닫은 뒤의 화면을 검수 항목으로 정리</span></div>
    <div><span>어떤 행동을 요청할까?</span><span><b>실행 모델</b><br>‘확인’ 버튼 클릭을 요청하고 클릭 후 화면을 해석</span></div>
    <div><span>무엇을 실행하고 기록할까?</span><span><b>QA 서버</b><br>버튼을 누르고 화면을 읽어 각각의 결과를 기록</span></div>
  </div>
</figure>

<span id="1-동료에게-어디까지-묻고-에이전트에게-무엇을-맡길까" aria-hidden="true"></span>
<span id="1-동료의-요청을-어떻게-검수-계획으로-만들까" aria-hidden="true"></span>

<span id="2-동료의-요청을-어떻게-검수-계획으로-만들까" aria-hidden="true"></span>
<span id="2-검수-요청을-어떻게-계획으로-구체화할까" aria-hidden="true"></span>

## 2. 검수할 내용을 어떻게 전달할까?

검수 계획을 세울 때 **대화 모델이 미리 물어봐야 할 정보와 실행 모델이 화면에서 직접 찾을 수 있는 정보**를 구분했습니다.

저희 수학 학습 서비스에서는 회원 번호와 이름으로 로그인합니다. 로그인 실패를 검수할 때도 실행 모델은 대화에서 전달받은 회원 정보만 사용합니다. 요청에 회원 정보가 빠져 있으면 대화 모델이 계획을 세우기 전에 어떤 회원 번호와 이름을 쓸지 묻습니다.

등록되지 않은 회원 정보로 로그인을 시도하면 ‘로그인 실패’라는 안내 문구와 ‘확인’ 버튼이 있는 팝업이 나타납니다. 팝업을 닫은 뒤에도 로그인 화면에 머무르는지 확인하려면 이 버튼을 눌러야 합니다.

그렇다면 회원 정보를 물어볼 때 “로그인 실패 팝업은 어떤 버튼을 눌러 닫나요?”라는 질문도 해야 할까요?

버튼 이름을 모르면 이 질문에 답하려고 직접 로그인을 시도해 실패 안내 팝업을 띄워 봐야 할 수도 있습니다. 검수를 맡기기 위해 검수 과정의 일부를 직접 수행해야 하는 셈입니다.

그래서 검수에 사용할 회원 정보는 대화 모델이 미리 묻고, 팝업을 닫을 버튼은 실행 모델이 검수 도중에 화면을 보고 찾도록 했습니다.

<span id="대화에서-정한-내용을-어떻게-실행-모델에-넘길까" aria-hidden="true"></span>

<span id="검수-계획을-왜-동료에게-승인받도록-했을까" aria-hidden="true"></span>

### 검수를 시작하기 전에 왜 계획을 승인받을까?

처음에는 실패 안내가 나타나는지만 확인해 달라고 했다가 대화 도중에 팝업을 닫은 뒤의 화면까지 봐 달라고 덧붙일 수도 있습니다. 대화 전체를 그대로 넘기면 실행 모델은 대화를 다시 해석해 최종적으로 무엇을 확인해야 하는지 판단해야 합니다.

그래서 대화 모델이 최종 합의한 내용을 검수 계획으로 정리하고, QA 서버가 대화 원문 대신 이 계획을 실행 모델에 전달하도록 했습니다.

이렇게 하면 대화 모델이 계획에서 빠뜨린 요청은 실행 모델이 알 길이 없습니다. 계획에 실패 안내를 확인하라는 내용만 담겼다면 실행 모델은 안내 문구를 읽고 검수를 마쳐도 계획을 그대로 따른 셈입니다.

그래서 요청한 내용이 빠짐없이 반영됐는지 실행 전에 확인할 수 있도록 **검수 순서와 확인할 항목, 기대 결과**를 카드에 담았습니다.

![로그인 실패 안내를 요청한 뒤, 팝업을 닫아도 로그인 화면에 남는지 추가로 묻습니다. 살피는 실패 안내를 기록하는 2단계와 팝업을 닫은 뒤의 화면을 확인하는 3단계를 계획에 담았습니다.](/assets/images/posts/qa2-login-plan.png "본문에 맞춰 재구성한 대화와 검수 계획입니다. 추가 요청과 그에 해당하는 3단계를 노란색으로 표시했습니다."){: .qa2-plan-card }

카드의 3단계와 두 번째 기대 결과를 보면, 팝업을 닫은 뒤에도 로그인 화면에 머물러야 한다는 조건이 담겨 있습니다. 어떤 버튼을 눌러 팝업을 닫을지는 실행 모델이 화면을 보고 정합니다.

<span id="2-모델이-테스트를-시작하겠다고-하면-실행해도-될까" aria-hidden="true"></span>
<span id="2-모델이-검수를-시작하겠다고-하면-실행해도-될까" aria-hidden="true"></span>
<span id="시작하지-마라고-했는데-모델이-실행을-요청한다면" aria-hidden="true"></span>
<span id="계획을-바꿔서-바로-시작해-달라고-한다면" aria-hidden="true"></span>

빠진 내용이 있다면 채팅으로 수정을 요청할 수 있습니다. ‘승인하고 실행’을 누르면 QA 서버는 이 카드에 담긴 계획을 실행 모델에 전달합니다.

<span id="4-모델은-어떻게-브라우저를-조작할까" aria-hidden="true"></span>
<span id="3-버튼을-누르는-데-성공하면-테스트도-성공한-걸까" aria-hidden="true"></span>
<span id="3-버튼을-누르면-검수를-마쳐도-될까" aria-hidden="true"></span>
<span id="2-버튼을-누르면-검수를-마쳐도-될까" aria-hidden="true"></span>
<span id="2-에이전트는-어떻게-검수-계획을-수행할까" aria-hidden="true"></span>
<span id="2-에이전트는-어떻게-브라우저를-조작하고-결과를-확인할까" aria-hidden="true"></span>

<span id="3-ai가-제출한-검수-결과를-어떻게-검증할까" aria-hidden="true"></span>

<span id="3-ai는-어떻게-검수를-수행하고-qa-서버는-그-결과를-어떻게-검증할까" aria-hidden="true"></span>
<span id="3-실행-모델은-어떻게-검수를-수행하고-qa-서버는-그-결과를-어떻게-검증할까" aria-hidden="true"></span>

## 3. 에이전트는 어떻게 스스로 검수를 수행할까?

이번 계획의 첫 단계는 등록되지 않은 회원 정보로 로그인을 시도하는 일입니다. 실행 모델이 QA 서버에 로그인을 요청하면 서버가 앞서 만든 로그인 전용 함수를 실행합니다. 실패 안내가 나타났는지 확인하려면 실행 모델은 그 직후의 화면을 봐야 합니다.

브라우저 자동화 라이브러리인 Playwright를 이용해 QA 서버에 화면을 읽는 `look`, 버튼을 누르는 `click`, 화면을 촬영하는 `screenshot` 등의 함수를 만들었습니다. 이렇게 실행 모델이 QA 서버에 호출을 요청할 수 있는 함수를 [**도구**](https://platform.claude.com/docs/ko/agents-and-tools/tool-use/overview)라고 합니다.

로그인을 시도한 뒤 실행 모델이 `look`의 응답에서 ‘로그인 실패’ 문구와 ‘확인’ 버튼을 찾았다고 해 보겠습니다. 이어서 팝업을 닫기 위해 `click`을 요청하면 QA 서버는 클릭을 완료했다고 답합니다.

<figure class="qa2 qa2-motion qa2-popup" markdown="0">
  <figcaption>‘확인’ 버튼을 눌렀다는 사실만으로 팝업이 닫혔는지 알 수 있을까?</figcaption>
  <div class="qa2-pair">
    <div><b>정상 동작</b>
      <div class="qa2-screen" aria-hidden="true">
        <span>회원 번호</span><span>이름</span><b>로그인</b>
        <div class="qa2-dialog"><div>로그인 실패<b>확인</b></div></div>
      </div>
    </div>
    <div><b>버그가 있는 경우</b>
      <div class="qa2-screen" aria-hidden="true">
        <span>회원 번호</span><span>이름</span><b>로그인</b>
        <div class="qa2-dialog"><div>로그인 실패<b>확인</b></div></div>
      </div>
    </div>
  </div>
  <div class="qa2-notes" aria-live="polite" aria-atomic="true">
    <span>
      <b>① 클릭 전 화면 읽기 · look</b>
      <strong class="qa2-common">두 화면 모두 ‘로그인 실패’ 문구와 ‘확인’ 버튼이 보입니다.</strong>
      실행 모델이 팝업을 닫기 위해 ‘확인’ 버튼을 찾았습니다.
    </span>
    <span>
      <b>② ‘확인’ 버튼 누르기 · click</b>
      <strong class="qa2-common">두 경우 모두 서버가 클릭을 완료했다고 답했습니다.</strong>
      우리 눈에는 차이가 보이지만, 실행 모델은 아직 팝업이 닫혔는지 모릅니다.
    </span>
    <span>
      <b>③ 클릭 후 화면 다시 읽기 · look</b>
      <span class="qa2-pair">
        <strong class="qa2-good">로그인 화면만 보입니다.</strong>
        <strong class="qa2-bad">‘로그인 실패’ 팝업이 여전히 보입니다.</strong>
      </span>
      클릭을 완료했다는 응답은 같았지만, 화면을 다시 읽어 보니 정상 동작 예시에서만 팝업이 닫혔습니다.
    </span>
  </div>
</figure>

`click`의 응답에는 버튼을 누른 뒤 화면에 무엇이 남았는지 담겨 있지 않습니다. 그래서 실행 모델은 `look`을 다시 요청해 화면에 남은 문구와 버튼 이름을 확인합니다.

이렇게 **실행 모델이 관찰한 결과를 바탕으로 다음 행동을 고르고, QA 서버가 그 행동을 실행해 결과를 돌려주는 과정**을 반복하는 구조를 [에이전트 루프(Agent Loop)](https://platform.claude.com/docs/ko/agents-and-tools/tool-use/how-tool-use-works#the-agentic-loop-client-tools)라고 합니다.

<span id="실행-모델은-이전에-확인한-내용을-어떻게-기억할까" aria-hidden="true"></span>
<span id="화면을-읽은-시점과-판정을-작성한-시점" aria-hidden="true"></span>

<span id="모델은-화면을-보고-나서-통과를-결정했을까" aria-hidden="true"></span>

<span id="실행-모델은-화면을-보고-나서-통과를-결정했을까" aria-hidden="true"></span>

### 실행 모델은 이전에 수행한 작업과 그 결과를 어떻게 알 수 있을까?

로그인 실패 팝업이 닫혔는지 판단하려면 실행 모델은 ‘확인’ 버튼을 누르기 전과 후의 화면을 비교해야 합니다. 그런데 두 화면의 조회 결과는 서로 다른 호출에서 전달됩니다.

QA 서버는 Claude의 [Messages API](https://platform.claude.com/docs/ko/build-with-claude/working-with-messages)로 실행 모델을 호출할 때마다 승인한 계획과 그동안 주고받은 메시지를 함께 보냅니다. 이 메시지에는 도구 실행 요청과 서버가 돌려준 결과도 담겨 있습니다.

예를 들어 실행 모델이 화면 조회를 요청하면 서버는 브라우저에서 읽은 내용을 메시지에 추가해 **다음 호출에서** 전달합니다. 덕분에 실행 모델은 클릭 후 화면과 함께 앞서 확인한 실패 안내와 클릭 기록도 볼 수 있습니다.

<figure class="qa2 qa2-motion qa2-messages" markdown="0">
  <figcaption>QA 서버가 실행 모델에 보내는 메시지</figcaption>
  <div>승인한 계획과 로그인 시도까지의 메시지는 ‘기존 기록’으로 묶었습니다.</div>
  <div class="qa2-key"><b>실행 모델의 요청</b><b>서버의 실행 결과</b></div>
  <div class="qa2-history">
    <div data-step="1"><b>1차 호출</b><span class="qa2-neutral">기존 기록</span></div>
    <div data-step="2"><b>2차 호출</b><span class="qa2-neutral">기존 기록</span><span><b>look</b><b>실패 안내</b></span></div>
    <div data-step="3"><b>3차 호출</b><span class="qa2-neutral">기존 기록</span><span><b>look</b><b>실패 안내</b></span><span><b>click</b><b>클릭 완료</b></span></div>
    <div data-step="4"><b>4차 호출</b><span class="qa2-neutral">기존 기록</span><span><b>look</b><b>실패 안내</b></span><span><b>click</b><b>클릭 완료</b></span><span><b>look</b><b>로그인 화면</b></span></div>
  </div>
  <div class="qa2-notes" aria-live="polite" aria-atomic="true">
    <span>① 로그인 시도 기록을 받은 실행 모델이 실패 안내가 떴는지 확인하려고 look을 요청합니다.</span>
    <span>② 첫 번째 조회 결과에서 ‘로그인 실패’ 문구와 ‘확인’ 버튼을 본 실행 모델이 click을 요청합니다.</span>
    <span>③ 클릭을 완료했다는 응답만으로는 팝업이 닫혔는지 알 수 없어 실행 모델이 다시 look을 요청합니다.</span>
    <span>④ 실행 모델이 두 조회 결과를 비교합니다. 실패 안내가 떴고 ‘확인’을 누른 뒤에는 로그인 화면만 남아 있어 ‘통과’를 제출합니다.</span>
  </div>
</figure>

### 실행 모델은 무엇을 기준으로 검수 결과를 결정할까?

이번 검수에서는 **로그인에 실패해야 검수를 통과할 수 있습니다.** 등록되지 않은 회원 정보로 로그인을 시도했으니 실패 안내가 나타나야 하고, ‘확인’을 누르면 팝업만 닫힌 채 로그인 화면에 머물러야 합니다.

‘확인’을 누른 뒤 화면을 다시 읽으려다 오류가 발생했다면 어떨까요? 팝업이 닫혔는지 알 수 없으니 버튼이 제대로 작동하지 않았다고 결론 내리기도 어렵습니다.

서비스가 기대와 다르게 동작한 경우와 QA 에이전트가 검수를 끝까지 수행하지 못한 경우를 구분하고 싶었습니다. 그래서 실행 모델이 다음 세 가지 중 하나로 검수 결과를 제출하도록 했습니다.

| ‘확인’을 누른 뒤 관찰한 결과 | 판정 |
| --- | --- |
| 팝업이 사라지고 로그인 화면에 남았다 | 통과 (`pass`) |
| 팝업이 그대로 남아 있었다 | 실패 (`fail`) |
| 이후 화면을 읽을 수 없었다 | 판정 불가 (`partial`) |

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">실행 모델은 어떻게 정해진 형식으로 검수 결과를 제출할까?</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

실행 모델이 검수 결과를 문장으로만 작성하면 QA 서버는 매번 그 문장을 해석해 판정을 알아내야 합니다. 그래서 검수를 마칠 때 `finish`라는 도구로 판정(`verdict`)과 요약(`summary`)을 나눠 제출하도록 했습니다.

아래는 `finish` 도구의 입력 형식을 정의한 코드를 간추린 것입니다.

```typescript
input_schema: {
  type: 'object',
  properties: {
    verdict: {
      type: 'string',
      enum: ['pass', 'fail', 'partial'],
    },
    summary: { type: 'string' },
  },
  required: ['verdict', 'summary'],
}
```

`enum`으로 판정에 쓸 수 있는 값을 세 가지로 제한하고, `required`로 판정과 요약을 모두 필수 항목으로 지정했습니다. 예를 들어 로그인 실패 팝업이 정상적으로 닫혔다면 실행 모델은 다음과 같은 값으로 `finish`를 호출합니다.

```json
{
  "verdict": "pass",
  "summary": "로그인 실패 안내가 나타났습니다. ‘확인’을 누르자 팝업이 닫히고 로그인 화면만 남았습니다."
}
```

QA 서버는 필수 항목이 빠졌거나 허용하지 않은 판정이 들어오면 `finish` 실행을 거절하고 실행 모델에 오류를 돌려줍니다.

다만 **형식이 올바르다고 해서 판정까지 정확하다는 보장은 없습니다.** 실행 모델이 팝업이 닫혔는지 확인하지 못해도 위와 같은 형식으로 ‘통과’를 제출할 수 있기 때문입니다.

[Claude 공식 문서 · 구조화된 출력(Structured Outputs)](https://platform.claude.com/docs/ko/build-with-claude/structured-outputs)

</details>
</div>

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">로그인 요청부터 결과를 돌려주기까지 한눈에 보기</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

아래 그림의 ①~③은 검수 요청과 계획 승인 과정을 보여 주는 예시입니다. ④~⑦은 개발 환경에서 QA 에이전트가 로그인 기능을 검수한 과정을 간추린 것입니다.

개발 환경에서는 실행 과정을 확인하기 위해 대화와 승인을 건너뛰고 미리 작성한 검수 계획을 실행 모델에 전달했습니다. 실행 모델은 서버에 ‘확인’ 버튼을 누르고 화면을 읽고 촬영해 달라고 요청했습니다. 잠시 후 화면을 한 번 더 읽어 달라고 요청한 뒤 그 결과를 보고 ‘통과’를 제출했습니다.

<figure class="qa2 qa2-motion qa2-overview" style="margin-inline: -14px" markdown="0">
  <figcaption>로그인 기능 검수 예시 · 요청부터 결과와 녹화 영상 확인까지</figcaption>
  <div class="qa2-arch">
    <div class="qa2-server-title">QA 서버</div>
    <div class="qa2-lane">
      <div class="qa2-peer"><b>요청자</b>QA 채팅</div>
      <div class="qa2-wires">
        <span data-wire="ask"></span>
        <span class="qa2-left qa2-reply" data-wire="plan"></span>
      </div>
      <div class="qa2-service"><b>요청 접수</b>대화록 저장</div>
    </div>
    <div class="qa2-lane">
      <div class="qa2-peer qa2-claude"><b>대화 모델</b>Sonnet</div>
      <div class="qa2-wires">
        <span class="qa2-left" data-wire="chat"></span>
        <span class="qa2-reply" data-wire="proposal"></span>
      </div>
      <div class="qa2-service"><b>대화 모델 호출</b>계획 관리</div>
    </div>
    <div class="qa2-handoff" data-wire="start">
      <b>계획을 승인하면</b>
      <div class="qa2-service"><b>브라우저 실행</b>녹화 시작</div>
    </div>
    <div class="qa2-agent-loop" role="group" aria-labelledby="qa2-loop-heading">
      <div class="qa2-loop-title" id="qa2-loop-heading">
        <b>실행 과정</b>
        <span>결과를 보고 다음 행동 결정</span>
      </div>
      <div class="qa2-lane">
        <div class="qa2-peer qa2-claude"><b>실행 모델</b>Haiku</div>
        <div class="qa2-wires">
          <span class="qa2-left" data-wire="report"></span>
          <span data-wire="action"></span>
        </div>
        <div class="qa2-service"><b>실행 모델 호출</b>실행 기록 관리</div>
      </div>
      <div class="qa2-return">
        <span data-wire="down"></span>
        <span class="qa2-reply" data-wire="up"></span>
      </div>
      <div class="qa2-lane">
        <div class="qa2-peer"><b>브라우저</b>Chromium</div>
        <div class="qa2-wires">
          <span class="qa2-left" data-wire="operate"></span>
          <span class="qa2-reply" data-wire="result"></span>
        </div>
        <div class="qa2-service"><b>도구 실행</b>Playwright</div>
      </div>
    </div>
    <div class="qa2-lane">
      <div class="qa2-peer qa2-result"><b>요청자</b>같은 채팅</div>
      <div class="qa2-wires">
        <span class="qa2-left qa2-reply" data-wire="deliver"></span>
      </div>
      <div class="qa2-service" data-wire="save"><b>결과 저장</b>녹화 마무리</div>
    </div>
  </div>
  <div class="qa2-notes" aria-live="polite" aria-atomic="true">
    <span data-route="ask">① 채팅으로 로그인 실패 안내와 팝업을 닫은 뒤의 화면까지 확인해 달라고 요청합니다.</span>
    <span data-route="chat proposal plan">② 대화 모델이 미등록 회원 정보로 로그인을 시도한 뒤 실패 안내와 로그인 화면 유지 여부를 확인하는 계획을 제안합니다.</span>
    <span data-route="approve start">③ 계획이 승인되면 서버가 브라우저를 열고 녹화를 시작합니다.</span>
    <span data-route="brief action down operate result up report" data-request="로그인 요청" data-operation="로그인 시도" data-result="시도 완료">④ 실행 모델의 요청대로 서버가 등록되지 않은 회원 정보로 로그인을 시도합니다.</span>
    <span data-route="action down operate result up report" data-request="조회 요청" data-operation="안내 읽기" data-result="로그인 실패">⑤ 서버가 화면에서 ‘로그인 실패’ 문구와 ‘확인’ 버튼을 읽어 실행 모델에 전달합니다.</span>
    <span data-route="action down operate result up report" data-request="클릭 요청" data-operation="‘확인’ 클릭" data-result="클릭 완료">⑥ 실행 모델의 요청에 따라 서버가 ‘확인’ 버튼을 누르고 클릭 결과를 돌려줍니다.</span>
    <span data-route="action down operate result up report verdict" data-request="재조회 요청" data-operation="다시 읽기" data-result="로그인 화면">⑦ 서버가 화면을 읽고 촬영한 뒤 한 번 더 읽습니다. 실행 모델은 로그인 화면만 남은 것을 확인하고 ‘통과’를 제출합니다.</span>
    <span data-route="save deliver">⑧ 서버가 브라우저를 닫고 녹화를 저장한 뒤 같은 채팅에 결과와 영상을 보냅니다.</span>
  </div>
  <div class="qa2-controls" hidden>
    <button type="button">이전</button>
    <button type="button">재생</button>
    <button type="button">다음</button>
  </div>
</figure>

</details>
</div>

## 4. 에이전트가 내린 판정을 어디까지 신뢰할 수 있을까?

[지난 글에서 소개한 설문 응답자 한 분](/ai/qa-agent-tool-1/#qa-시간이-오히려-늘어난-경우도-있었습니다)은 에이전트가 요청받은 조건 중 일부만 확인해 오히려 검수에 시간이 더 걸렸다고 답했습니다. 이분은 결과 화면에서 확인한 항목과 놓친 항목을 구분해 달라고 했습니다.

앞선 로그인 검수에서 실행 모델이 “팝업을 닫은 뒤에도 로그인 화면에 머물렀습니다”라고 보고했다고 해 보겠습니다. 실행 모델이 실제로 ‘확인’을 누른 뒤의 화면을 받아 보지 못했다면 이 보고를 믿기 어렵습니다.

QA 서버는 도구를 실행할 때마다 요청에 번호를 붙이고 실행 결과와 오류를 기록합니다. 실행 모델의 보고와 별개로 서버에 남는 이 기록을 이용해 **실행 모델이 판정을 내리기 전에 화면을 볼 기회가 있었는지** 검사했습니다.

<span id="화면을-읽기도-전에-통과를-결정한다면" aria-hidden="true"></span>

### 화면 조회와 판정 제출을 한꺼번에 요청한다면?

3장의 예시에서 실행 모델은 세 번째 호출에서 ‘확인’을 누른 뒤의 화면을 요청했고, 네 번째 호출에서야 그 결과를 받았습니다.

그런데 실행 모델은 한 번의 응답에서 여러 도구를 요청할 수 있습니다. 세 번째 호출에서 화면 조회(`look`)와 판정 제출(`finish`)을 함께 요청했다면, 팝업이 닫혔는지 확인하기도 전에 판정을 내린 셈입니다.

그래서 QA 서버는 **다른 도구와 함께 요청한 `finish`를 거절합니다.** 위 예시라면 `look`만 실행하고, 다음 호출에서 조회 결과를 전달하면서 판정을 따로 제출하라고 알려 줍니다.

<span id="서버는-통과를-어디까지-검증할-수-있을까" aria-hidden="true"></span>
<span id="화면을-한-번이라도-읽었다면-통과를-인정해도-될까" aria-hidden="true"></span>

### 화면을 한 번도 읽지 않고 ‘통과’를 제출한다면?

QA 서버는 검수를 시작할 때부터 실행 모델에 화면을 조회하는 `look`과 판정을 제출하는 `finish`를 함께 제공합니다. 어떤 도구를 먼저 요청할지는 실행 모델이 정합니다. 따라서 `finish`를 단독으로 요청하도록 해도 첫 응답에서 곧바로 ‘통과’를 제출할 수 있습니다.

화면을 볼 기회조차 없었다면 ‘통과’를 인정하기 어렵습니다. 그래서 실행 모델이 ‘통과’를 제출하면 QA 서버는 **판정을 받기 전에 화면 조회 결과나 촬영한 이미지를 한 번이라도 전달했는지** 확인합니다. 그런 기록이 없으면 ‘판정 불가’로 바꿉니다.

이 검사는 별도의 준비 작업 없이 화면만 살펴보거나 회원 로그인을 시도한 뒤 화면을 확인하는 계획에 공통으로 적용합니다. 로그인에 성공한 뒤 메인 화면을 확인할 때도, 이번 예시처럼 로그인에 실패한 뒤 안내 문구를 확인할 때도 같은 규칙을 씁니다. 회원 가입이나 학습 진도 변경까지 포함한 계획은 이 검사에서 제외합니다.

아래는 서버의 검사 코드를 간추린 것입니다. `sawScreenBeforeFinish`는 실제로 실행한 도구의 기록에서 앞선 호출의 `look`이 성공했거나 `screenshot`으로 이미지를 얻었는지 확인합니다.

```typescript
if (run.verdict === 'pass' && !preparation &&
    isReadOnly(run.operations) && !sawScreenBeforeFinish(context)) {
  run.verdict = 'partial'
  run.summary = '판정 전에 실행 모델에 화면을 전달하지 못했습니다.'
}
```

이 규칙은 화면 조회만 하는 검수 계획으로 따로 검증했습니다. 실행 모델이 제출할 판정을 ‘통과’로 고정한 뒤 화면을 아예 읽지 않은 경우, 조회에 실패한 경우, 조회에 성공한 경우를 비교했습니다. 서버는 앞선 호출에서 조회에 성공했을 때만 ‘통과’를 유지하고 나머지는 ‘판정 불가’로 바꿨습니다.

로그인 검수에 이 두 규칙을 적용하면 로그인 화면이 어떻게 생겼는지 몰라도 실행 모델이 화면을 한 번도 받지 못한 채 제출한 ‘통과’는 걸러낼 수 있습니다. 다만 화면 조회에 한 번 성공했다는 기록만으로는 ‘확인’을 누른 뒤의 화면까지 살펴봤는지 알 수 없습니다.

로그인 검수에 한해서는 팝업이 사라지고 입력칸이 남았는지 서버가 직접 검사할 수도 있습니다. 그렇게 모든 요청을 처리하려면 검수할 내용이 바뀔 때마다 개발자가 검사 코드를 추가해야 합니다. 화면마다 다른 검사 코드를 작성하지 않고도 판정의 근거를 확인할 방법이 필요했습니다.

<span id="4-모델이-제출한-통과를-어디까지-믿을-수-있을까" aria-hidden="true"></span>
<span id="3-모델이-제출한-통과를-어디까지-믿을-수-있을까" aria-hidden="true"></span>
<span id="3-에이전트가-부탁한-내용을-모두-확인했는지-어떻게-알-수-있을까" aria-hidden="true"></span>
<span id="화면을-조회한-기록만으로는-부족했습니다" aria-hidden="true"></span>

<span id="4-동료가-부탁한-내용을-모두-확인했는지-알-수-있을까" aria-hidden="true"></span>

<span id="4-요청받은-검수-항목을-모두-확인했는지-알-수-있을까" aria-hidden="true"></span>

<span id="4-검수-계획을-활용하면-놓친-항목을-찾아낼-수-있을까" aria-hidden="true"></span>

<span id="4-실행-모델이-요청받은-검수를-빠짐없이-수행했는지-어떻게-알-수-있을까" aria-hidden="true"></span>
<span id="4-확인하지-못한-항목까지-통과로-처리되는-문제" aria-hidden="true"></span>

## 5. 검수 결과를 더 신뢰하려면 무엇이 필요할까?

로그인 실패 안내를 읽고 ‘확인’ 버튼까지 눌렀지만, 그 뒤에는 화면 조회와 촬영에 모두 실패했다고 해 보겠습니다. 실패 안내만 확인하고 팝업은 닫아 둬도 된다는 요청이었다면 이미 필요한 화면을 봤습니다. 팝업을 닫은 뒤에도 로그인 화면에 머무르는지 확인해 달라는 요청이었다면 아직 결론을 내릴 수 없습니다.

같은 실행 기록을 두고도 **무엇을 확인하기로 했느냐에 따라 ‘통과’를 인정할 조건이 달라집니다.** 그렇다면 실행 전에 승인한 검수 계획을 판정할 때도 쓸 수 있지 않을까요?

이 아이디어를 로그인 예시로 실험했습니다. 여기서부터 소개하는 두 가지 검사 방식은 아직 제품에 적용하지 않았습니다.

<span id="실행-전에-승인한-계획을-판정할-때도-쓸-수-있을까" aria-hidden="true"></span>
<span id="검수-계획과-실행-기록을-대조하면-빠진-항목을-찾을-수-있을까" aria-hidden="true"></span>
<span id="동료가-승인한-검수-계획과-실행-기록을-대조해-봤습니다" aria-hidden="true"></span>
<span id="승인된-검수-계획과-실행-기록을-대조해-봤습니다" aria-hidden="true"></span>
<span id="검수-계획과-실행-기록을-어떻게-연결했을까" aria-hidden="true"></span>
<span id="동료가-승인한-항목을-실제-실행-기록과-어떻게-연결할까" aria-hidden="true"></span>
<span id="실행-모델이-검수한-내용을-어떻게-증명하도록-할까" aria-hidden="true"></span>

<span id="동료가-승인한-항목마다-근거를-확인했습니다" aria-hidden="true"></span>

### 승인된 검수 항목마다 근거를 확인했습니다

실행 모델이 보고한 항목만 검사하면 보고에서 빠진 항목은 검사할 기회조차 없습니다. 그래서 실험에서는 서버가 승인된 계획의 각 항목을 하나씩 짚어 가며 판정에 필요한 화면을 실행 모델에 전달했는지 확인하도록 했습니다.

여기에는 한 가지 조건이 필요했습니다. 실행 모델은 화면을 보며 팝업을 닫을 버튼을 찾을 수 있지만, 서버가 클릭 기록을 대조하려면 어떤 버튼을 눌러야 하는지 알아야 합니다. 이번 실험에서는 다음과 같이 요청에 버튼 이름을 넣었습니다.

> 등록되지 않은 회원 정보로 로그인을 시도했을 때 실패 안내가 나타나는지, ‘확인’을 누르면 팝업만 닫히고 로그인 화면에 그대로 남는지 봐 주세요.

| 승인한 검수 항목 | 필요한 화면 | 전달 여부 |
| --- | --- | --- |
| 실패 안내가 나타났는가? | 로그인 시도 직후 | 예 |
| 팝업이 사라졌는가? | ‘확인’ 클릭 직후 | **아니요** |
| 로그인 화면에 남았는가? | ‘확인’ 클릭 직후 | **아니요** |

QA 서버는 도구를 실행할 때마다 실행 결과와 함께 기록 번호를 보냅니다. 예를 들어 실행 모델이 팝업이 사라졌다고 판정하려면 **‘확인’을 누른 기록과 그 뒤에 화면을 읽은 기록**의 번호를 함께 제출해야 합니다. 서버는 두 기록을 찾아 조작과 화면 조회가 순서대로 성공했는지 확인합니다.

<span id="항목별로-근거를-검사하면-잘못된-통과를-걸러낼-수-있을까" aria-hidden="true"></span>

<span id="같은-실행-기록으로-두-서버를-비교했습니다" aria-hidden="true"></span>

### 같은 실행 기록으로 변경 전후의 판정을 비교했습니다

실행 모델이 클릭 뒤의 화면을 보지 못하고도 ‘통과’를 제출한다면 서버가 이를 걸러낼 수 있을까요? 검사 방식에 따른 차이를 보려고 테스트 코드로 같은 실행 기록을 재현하고 실행 모델 대신 ‘통과’를 제출했습니다. 항목별로 검사하는 서버에는 근거로 삼은 기록 번호도 제출했습니다. 팝업을 닫은 뒤 확인해야 하는 두 항목에는 클릭에 성공한 기록과 그 뒤 화면 조회에 실패한 기록을 연결했습니다.

| 승인한 검수 범위 | 화면 전달 여부만 검사 | 항목별로 근거 검사 |
| --- | --- | --- |
| 실패 안내까지 확인 | 통과 | 통과 |
| 팝업을 닫은 뒤의 화면까지 확인 | 통과 | **판정 불가** |

<span id="마지막-클릭-뒤에-항상-화면을-다시-봐야-할까" aria-hidden="true"></span>
<span id="같은-버튼을-눌러도-확인해야-하는-내용은-달랐습니다" aria-hidden="true"></span>
<span id="같은-행동을-수행해도-검수-계획에-따라-판정이-달라질까" aria-hidden="true"></span>
<span id="같은-클릭-뒤에도-요청에-따라-확인할-내용이-달라질까" aria-hidden="true"></span>
<span id="정상적으로-검수를-마친-경우까지-막지는-않을까" aria-hidden="true"></span>

두 요청 모두 실패 안내 화면을 전달한 기록이 있어 기존 서버는 ‘통과’를 받아들였습니다. 승인한 항목마다 근거를 검사하자 클릭 뒤의 화면까지 확인해야 하는 경우에만 ‘판정 불가’로 바뀌었습니다.

<span id="팝업이-실제로-닫혔는지도-알-수-있을까" aria-hidden="true"></span>
<span id="4-모델이-화면을-잘못-해석해도-서버가-알아챌-수-있을까" aria-hidden="true"></span>
<span id="모델이-화면을-잘못-해석해도-서버가-알아챌-수-있을까" aria-hidden="true"></span>
<span id="실행-모델이-화면을-잘못-해석해도-서버가-알아챌-수-있을까" aria-hidden="true"></span>
<span id="실행-기록만으로-모델의-판단까지-검증할-수-있을까" aria-hidden="true"></span>

다만 실행 모델이 전달받은 화면을 올바르게 해석했는지는 실행 기록만으로 알 수 없었습니다. 실제로 ‘확인’을 누른 뒤에도 팝업이 남아 있는 화면을 전달하고 테스트 코드로 ‘통과’를 제출하자 QA 서버는 그대로 받아들였습니다.

<span id="5-서버가-모든-검수-결과를-판단할-수-있을까" aria-hidden="true"></span>
<span id="4-서버가-모든-검수-결과를-판단할-수-있을까" aria-hidden="true"></span>
<span id="5-실험한-검증-방식을-왜-제품에-적용하지-않았을까" aria-hidden="true"></span>
<span id="5-검수-계획과-실행-기록을-언제-연결해야-할까" aria-hidden="true"></span>
<span id="동료에게-어디서부터-다시-확인할지-알려-줄-수-있을까" aria-hidden="true"></span>
<span id="어디서부터-다시-확인해야-하는지-알려-줄-수-있을까" aria-hidden="true"></span>
<span id="서버가-직접-누른-버튼인데-왜-클릭-여부를-설명하지-못했을까" aria-hidden="true"></span>
<span id="서버가-직접-수행한-작업을-왜-모델에게-다시-물어봐야-했을까" aria-hidden="true"></span>

<span id="5-모델이-보고에서-빠뜨린-작업을-추적하는-방법" aria-hidden="true"></span>
<span id="5-실행-모델이-보고에서-빠뜨린-작업을-추적하는-방법" aria-hidden="true"></span>

<span id="서버가-직접-누른-버튼인데-왜-모델의-보고가-필요했을까" aria-hidden="true"></span>

### 서버가 직접 누른 버튼인데 왜 실행 모델의 보고가 필요했을까?

이번에는 실제 실행 모델을 모의 로그인 화면에 연결해 같은 검수를 두 번 진행했습니다. 앞선 실험처럼 ‘확인’을 누른 뒤에는 화면 조회와 촬영이 모두 실패하도록 설정했습니다.

두 번 모두 서버는 ‘확인’을 눌렀고 실행 모델은 ‘판정 불가’를 제출했습니다. 그런데 두 번째 검수에서는 요약에 ‘확인’을 눌렀다고 쓰고도 **항목별 근거에서 클릭 기록을 빠뜨렸습니다.**

서버에는 클릭에 성공한 기록이 남아 있었습니다. 그런데 서버는 **검수가 끝난 뒤에** 실행 모델이 제출한 번호를 보고서야 그 기록을 ‘팝업 닫기’ 단계와 연결했습니다. 실행 모델이 번호를 빠뜨리자 서버가 직접 누른 버튼인데도 어느 단계에서 눌렀는지 설명할 수 없었습니다.

<span id="버튼을-누를-때부터-검수-단계를-함께-기록하면-어떨까" aria-hidden="true"></span>

### 버튼을 누를 때 검수 단계도 함께 기록했습니다

실행 모델이 ‘확인’을 눌러 달라고 요청할 때 이미 팝업을 닫겠다는 목적은 정해져 있습니다. 그래서 두 번째 설계에서는 **도구를 요청할 때 승인한 계획의 어느 단계를 수행 중인지** 실행 모델이 알려 주고, 서버가 그 단계와 실제 실행 결과를 함께 저장하도록 했습니다.

<figure class="qa2" markdown="0">
  <figcaption>클릭 기록을 검수 단계와 연결하는 시점</figcaption>
  <div class="qa2-origin">‘확인’ 버튼 클릭 성공</div>
  <div class="qa2-fork">
    <div>
      <b>검수 종료 시 연결</b>
      <div class="qa2-neutral">클릭 성공 기록<br>검수 단계 미지정</div>
      <div class="qa2-wait">마지막 보고에서<br>클릭 근거 누락</div>
      <div class="qa2-wait"><b>어느 단계에서<br>눌렀는지 모름</b></div>
    </div>
    <div>
      <b>도구 실행 시 연결</b>
      <div>클릭 성공 기록<br>‘팝업 닫기’ 지정</div>
      <div class="qa2-wait">마지막 보고에서<br>클릭 근거 누락</div>
      <div class="qa2-good"><b>‘팝업 닫기’ 단계의<br>클릭 성공 확인</b></div>
    </div>
  </div>
</figure>

<span id="어떤-버튼을-눌렀는지-서버가-구별할-수-있을까" aria-hidden="true"></span>
<span id="qa-서버는-모델이-제출한-판정을-어떻게-검증할까" aria-hidden="true"></span>

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">항목별 근거를 검사하고 최종 판정을 정하는 규칙</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

- **‘확인’ 버튼을 눌렀는가?**<br>
  ‘팝업 닫기’ 단계에서 해당 버튼을 누르는 데 성공한 기록을 찾습니다.
- **버튼을 누른 뒤 화면을 다시 확인했는가?**<br>
  같은 단계에서 클릭 이후 화면을 읽거나 촬영하는 데 성공한 기록을 찾습니다. 다른 조작으로 화면이 바뀌었을 수 있으므로 다음 조작 전까지의 기록만 사용합니다.
- **실행 모델이 판정을 내리기 전에 그 화면을 받았는가?**<br>
  서버가 화면을 읽었더라도 전달하지 못했다면 판정의 근거로 인정하지 않습니다.
- **실행 모델이 제출한 근거가 실제 기록과 일치하는가?**<br>
  근거로 제출한 클릭과 화면 조회 또는 촬영 기록이 앞선 조건을 충족하는지 확인합니다.

| 실행 모델이 제출한 근거 | 서버의 검사 결과 |
| --- | --- |
| ‘확인’ 버튼 클릭 → 이후 화면 조회 성공 → 판정 전 실행 모델에 전달 | 근거 인정 |
| ‘확인’ 버튼 클릭 → 클릭 후 화면 조회 실패 | 화면 확인 근거 부족 |
| 로그인 버튼 클릭 → 로그인 시도 직후 화면 조회 성공 | 다른 검수 단계의 기록 |
| 화면 조회 기록만 제출 | 클릭 근거 누락 |

근거가 일치하면 실행 모델이 해당 항목에 제출한 ‘통과’나 ‘실패’를 인정합니다. 근거가 부족해 끝내 확인하지 못한 항목은 ‘판정 불가’로 남깁니다. 승인한 범위 안에서 검수를 마쳤을 때 최종 판정은 다음과 같습니다.

| 항목별 판정 | 최종 판정 |
| --- | --- |
| 근거가 확인된 ‘실패’가 하나라도 있음 | 실패 |
| ‘실패’는 없지만 ‘판정 불가’인 항목이 남아 있음 | 판정 불가 |
| 모든 항목이 ‘통과’ | 통과 |

</details>
</div>

<span id="설계를-바꾸자-무엇이-달라졌을까" aria-hidden="true"></span>

두 번째 검수에서 남긴 실행 기록과 실행 모델의 보고로 두 설계를 비교했습니다. 당시 도구 요청에는 검수 단계가 없어서 새 설계를 시험할 때는 제가 각 요청에 해당 단계를 표시했습니다.

| 구분 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 최종 판정 | 판정 불가 | 판정 불가 |
| 판정 사유 | 계획한 행동과 제출한 근거가 일치하지 않음 | ‘확인’ 클릭 성공, 이후 화면 조회와 촬영 실패 |

두 설계 모두 팝업이 닫혔는지 알 수 없어 최종 판정은 같았습니다. 다만 클릭할 때 검수 단계를 함께 기록하자 실행 모델이 마지막 보고에서 클릭 기록을 빠뜨려도 서버가 **‘확인’을 누르는 데는 성공했지만 그 뒤의 화면을 가져오지 못했다**고 설명할 수 있었습니다.

<span id="개선한-설계를-왜-제품에-적용하지-않았을까" aria-hidden="true"></span>
<span id="항목별-판정-검사를-제품에-적용하지-않은-이유" aria-hidden="true"></span>

## 마치며

로그인 실패 안내를 확인했다는 기록 하나로 검수를 마쳐도 될 때가 있고, 똑같은 기록만으로는 ‘통과’를 받아들일 수 없을 때가 있었습니다. 둘을 가르는 기준은 처음에 어디까지 확인하기로 했느냐였습니다.

이번 실험에서 검수 계획은 실행 모델에 할 일을 알려 주는 동시에 QA 서버가 판정의 근거를 검증하는 기준이 됐습니다. 팝업을 닫은 뒤의 화면까지 검수하기로 했다면, 어떤 버튼을 눌러야 할지는 실행 모델이 화면을 보고 정할 수 있습니다. 서버에는 버튼을 누른 뒤의 화면을 실행 모델에 전달했는지 확인할 기록이 남아야 합니다.

이제는 에이전트에게 어떤 판단을 맡길지 정할 때 **그 판단을 믿으려면 무엇을 확인할 수 있어야 하는지**도 함께 생각합니다. 이렇게 에이전트에게 무엇을 맡기고 어떻게 맡길지 설계하면, 에이전트의 QA도 믿을 수 있는 검증 단계가 될 수 있다는 걸 배웠습니다.
