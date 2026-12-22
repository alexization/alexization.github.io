---
header:
  teaser: /assets/images/posts/qa-agent-tool-2.webp
  og_image: /assets/images/posts/qa-agent-tool-2.webp
  og_image_alt: "머리 위에 물음표가 뜬 살피가 녹화 화면의 초록색 통과 표시를 살펴보고 있다."

title: "LLM으로 QA 에이전트를 만들며 모델과 서버의 역할을 나누기 (2)"
series: "AI 에이전트 QA 도구"
excerpt: "열 개 등급 중 세 개만 선택해 본 QA 에이전트가 ‘통과’를 제출했습니다. 로그인 테스트를 따라가며 모델과 서버의 역할을 나누고, 서버가 미확인 등급을 찾아 통과를 보류하도록 만든 과정을 소개합니다."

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
last_modified_at: 2026-12-22

published: true
---

<link rel="stylesheet" href="/assets/css/qa2-code.css">
<link rel="stylesheet" href="/assets/css/qa2-figures.css">
<script defer src="/assets/js/qa2-figures.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

제가 개발하는 수학 학습 서비스에서는 무료 체험을 시작할 때 출생연도에 따라 학습 등급을 추천합니다. A부터 J까지 열 개의 등급 중 최대 세 개를 추천하지만, 사용자는 추천 여부와 관계없이 원하는 등급을 선택할 수 있습니다.

![추천 등급 G, H, I 중 G가 선택된 예시. 양옆에 작은 F와 J 카드와 이동 화살표가 있고, 아래에 A부터 J까지 표시됩니다.](/assets/images/posts/qa2-grade-choice.svg "설명을 위해 추천 범위와 선택한 등급을 표시했습니다. 카드를 넘기면 A부터 J까지 고를 수 있습니다.")

이 기능을 테스트하기 위해 제가 만든 QA 에이전트에 다음과 같이 요청했습니다.

> 체험회원 가입 시 등급 선택이 정책대로 동작하는지 확인해 줘.

에이전트가 작성한 테스트 계획에는 추천 목록에 없는 등급까지 포함해 열 개의 등급을 모두 선택할 수 있는지 확인하는 항목이 있었습니다.

그런데 에이전트가 직접 선택해 본 등급은 B, G, J 세 개뿐이었습니다. 나머지 일곱 등급은 직접 눌러 보지 않았다고 보고했는데도 최종 판정은 **‘통과’**였습니다.

일곱 등급을 확인하지 못했다는 보고가 어떻게 ‘통과’로 저장됐을까요?

먼저 로그인 테스트를 따라가며 에이전트가 화면을 조작하고 결과를 제출하는 과정을 살펴보겠습니다. 그런 다음 등급 선택 사례로 돌아와 서버가 어떤 근거로 판정을 검증할 수 있었는지 설명하겠습니다.

[1편](/ai/qa-agent-tool-1/)에서 소개한 QA 도구는 채팅으로 확인하고 싶은 기능을 설명하면 브라우저에서 직접 테스트하고 결과와 녹화 영상을 돌려줍니다. 제가 일하는 팀에서는 여러 직군의 동료가 QA를 나눠서 합니다. 같은 기능을 테스트해도 사람마다 확인하고 싶은 조건이 달랐습니다.

예를 들어 이 서비스에서는 회원 번호와 이름으로 로그인합니다. 입력한 정보와 일치하는 회원이 없으면 ‘로그인 실패’ 팝업이 뜹니다. 이 동작은 테스트 코드로 미리 작성해 둘 수 있습니다. 그런데 다음과 같은 요청이 들어오면 팝업을 닫고 나서도 확인할 게 생깁니다.

> 등록되지 않은 회원 정보로 로그인을 시도해 주세요. 실패 안내가 뜨는지, ‘확인’을 누르면 팝업만 닫히고 로그인 화면에 남는지 봐 주세요.

확인할 항목이 추가될 때마다 개발자가 테스트 코드를 수정해야 한다면 동료는 그동안 기다려야 합니다. 평소 쓰는 말로 테스트를 요청하면 대규모 언어 모델(LLM)이 필요한 조건을 되묻고, 화면을 보면서 테스트 방법을 정하도록 만들고 싶었습니다.

계획을 세울 때는 답변에 따라 확인할 내용이 달라지고, 실행할 때는 브라우저에 나타난 화면에 따라 다음 행동이 달라집니다. 그래서 Claude에 두 가지 역할을 나눠 맡겼습니다. **대화 모델**은 대화 내용을 바탕으로 테스트 계획을 작성하고, **실행 모델**은 승인된 계획에 따라 브라우저에서 할 일을 정합니다. QA 서버는 계획과 승인 상태를 관리하고 실행 모델이 요청한 동작을 수행합니다.

처음에는 모델이 어떻게 화면을 보고 다음 행동을 정할 수 있을지 궁금했습니다. 실제로 테스트를 맡겨 보면서 **무엇을 모델의 판단에 맡기고 어디까지 서버가 직접 확인해야 할지** 고민하게 됐습니다.

<figure class="qa2 qa2-motion qa2-overview" markdown="0">
  <figcaption>테스트 요청부터 결과와 녹화 영상 확인까지</figcaption>
  <div class="qa2-arch">
    <div class="qa2-server-title">QA 서버</div>
    <div class="qa2-lane">
      <div class="qa2-peer"><b>동료</b>QA 채팅</div>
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
      <b>동료가 계획을 승인하면</b>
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
      <div class="qa2-peer qa2-result"><b>동료</b>같은 채팅</div>
      <div class="qa2-wires">
        <span class="qa2-left qa2-reply" data-wire="deliver"></span>
      </div>
      <div class="qa2-service" data-wire="save"><b>결과 저장</b>녹화 마무리</div>
    </div>
  </div>
  <div class="qa2-notes" aria-live="polite" aria-atomic="true">
    <span data-route="ask">① “로그인 실패 안내를 확인해 주세요”라는 요청이 들어옵니다.</span>
    <span data-route="chat proposal plan">② 대화 모델이 추가로 확인할 내용을 묻고, 답변을 반영해 팝업을 닫은 뒤까지 확인하는 계획을 제안합니다.</span>
    <span data-route="approve start">③ 계획이 승인되면 서버가 브라우저를 열고 녹화를 시작합니다.</span>
    <span data-route="brief action down operate result up report" data-request="로그인 요청" data-operation="로그인 시도" data-result="시도 완료">④ 실행 모델의 요청대로 서버가 등록되지 않은 회원 정보로 로그인을 시도합니다.</span>
    <span data-route="action down operate result up report" data-request="조회 요청" data-operation="안내 읽기" data-result="로그인 실패">⑤ 서버가 화면에서 ‘로그인 실패’ 문구와 ‘확인’ 버튼을 읽어 모델에 전달합니다.</span>
    <span data-route="action down operate result up report" data-request="클릭 요청" data-operation="‘확인’ 클릭" data-result="클릭 완료">⑥ 서버가 모델의 요청에 따라 ‘확인’ 버튼을 누르고 클릭 결과를 돌려줍니다.</span>
    <span data-route="action down operate result up report verdict" data-request="재조회 요청" data-operation="다시 읽기" data-result="로그인 화면">⑦ 모델이 화면을 다시 읽고 로그인 화면만 남은 것을 확인해 ‘통과’를 제출합니다.</span>
    <span data-route="save deliver">⑧ 서버가 브라우저를 닫고 녹화를 저장한 뒤 같은 채팅에 결과와 영상을 보냅니다.</span>
  </div>
  <div class="qa2-controls" hidden>
    <button type="button">이전</button>
    <button type="button">재생</button>
    <button type="button">다음</button>
  </div>
</figure>

본문의 코드와 메시지는 흐름을 따라가기 쉽도록 간추렸습니다.

## 1. 모델이 고른 행동은 누가 실행할까?

QA 서버에서 Claude에 메시지를 보내고 응답을 받기 위해 [Messages API](https://platform.claude.com/docs/ko/build-with-claude/working-with-messages)를 사용했습니다. 앞의 로그인 요청을 `request`에 담아 보내면 어떤 일이 일어날까요?

```typescript
const response = await client.messages.create({
  model: settings.agentModel,
  max_tokens: 1024,
  messages: [{ role: 'user', content: request }],
})
```

이 코드만 실행하면 수학 학습 서비스에는 로그인 요청이 한 건도 들어오지 않습니다. Claude가 로그인 방법을 설명할 수는 있어도 브라우저에 값을 입력하고 버튼을 누를 수단이 없기 때문입니다.

그래서 [Claude Code의 동작 원리](https://code.claude.com/docs/ko/how-claude-code-works)를 살펴봤습니다. Claude Code에 “이 테스트가 왜 깨지는지 찾아서 고쳐 줘”라고 요청하면 모델은 어떤 파일을 읽고 어디를 수정할지 정합니다. 파일을 열고 테스트를 실행하는 일은 Claude Code가 맡습니다. 테스트가 여전히 실패하면 오류 메시지를 모델에 돌려주고, 모델은 그 내용을 바탕으로 다음에 고칠 곳을 정합니다.

Claude Code처럼 모델이 도구를 사용하고 그 결과에 따라 다음 행동을 정하는 시스템을 **AI 에이전트**라고 합니다. Anthropic은 모델에 도구를 제공하고 다음 판단에 필요한 정보를 관리하는 부분을 **에이전트 하네스(Agent Harness)**라고 부릅니다.

제가 만드는 도구에서는 QA 서버가 이 역할을 맡습니다. 서버에 브라우저를 조작할 도구를 만들고, 모델이 요청한 동작을 실행한 뒤 그 결과를 모델에 돌려주기로 했습니다.

## 2. 모델이 브라우저를 조작하려면

개발 환경에 등록되지 않은 회원 번호와 이름을 테스트용으로 준비했다고 가정하겠습니다. 사람이 로그인할 때는 화면에서 입력칸을 찾아 값을 채우고 로그인 버튼을 누릅니다. 모델도 각 동작을 요청할 수 있도록 브라우저 자동화 라이브러리인 Playwright로 화면을 읽는 `look`, 값을 입력하는 `fill`, 버튼을 누르는 `click`을 만들었습니다.

### 모델이 `look`을 요청하면 서버는 어떤 함수를 실행할까?

`look`은 화면에 있는 버튼과 입력칸, 안내 문구를 모델이 읽을 수 있는 텍스트로 정리합니다. QA 서버에 등록한 도구의 정의를 간추리면 다음과 같습니다.

```typescript
{
  name: 'look',
  description:
    '현재 화면의 접근성 스냅샷(YAML: role, 이름, 글자)과 URL을 본다. ' +
    '다음 행동을 정하기 전에 화면을 텍스트로 확인할 때 쓴다.',
  input_schema: { type: 'object', properties: {} },
  run: (ctx) => ctx.session.snapshot(),
}
```

이 중 Messages API의 [`tools`](https://platform.claude.com/docs/ko/agents-and-tools/tool-use/overview)에 담아 모델에 보내는 건 이름(`name`), 설명(`description`), 입력 형식(`input_schema`) 세 가지입니다. **`run` 함수는 QA 서버에 남습니다.** 현재 화면을 읽을 때는 별도로 입력할 값이 없어서 `properties`를 비워 뒀습니다.

로그인을 시도한 직후, 모델이 실패 안내가 떴는지 확인하려고 `look`을 요청했다고 해 보겠습니다.

```json
{
  "type": "tool_use",
  "id": "t1",
  "name": "look",
  "input": {}
}
```

이 요청을 받은 QA 서버는 `runTool`로 `look`에 등록된 `run` 함수를 실행합니다. `ctx.session`은 이번 테스트에서 사용하는 브라우저 세션입니다. 세션의 `snapshot()`은 Playwright의 `ariaSnapshot()`으로 현재 페이지를 읽습니다.

```typescript
aria = await this.page.locator('body').ariaSnapshot({ timeout: 5000 })
```

`ariaSnapshot()`은 화면에 있는 입력칸이나 버튼의 역할과 이름, 안내 문구 등을 텍스트로 읽어 옵니다. 이 결과를 **접근성 스냅샷**이라고 합니다. 예를 들어 ‘확인’ 버튼은 `button "확인"`으로 표시됩니다.

테스트 중에는 같은 화면도 여러 번 읽습니다. 매번 화면 전체를 이미지로 보내는 부담을 줄이면서 읽어 온 역할과 이름을 다음 동작에 그대로 쓸 수 있도록 `look`을 기본 도구로 정했습니다. 다만 스냅샷에 버튼이 있어도 실제로는 다른 요소에 가려져 있을 수 있습니다. 이런 경우에 화면을 이미지로 확인할 수 있도록 `screenshot`도 마련했습니다.

QA 서버는 `look`으로 읽은 내용을 `tool_result`에 담아 앞서 주고받은 메시지와 함께 모델에 보냅니다. 결과에서 로그인 실패 안내와 버튼만 추리면 다음과 같습니다.

```json
{
  "type": "tool_result",
  "tool_use_id": "t1",
  "content": "로그인 실패\nbutton \"확인\""
}
```

모델이 한 번에 여러 도구를 요청해도 어떤 요청의 결과인지 알 수 있도록 서버는 요청의 `id`를 결과의 `tool_use_id`에 그대로 넣습니다.

### 화면에서 읽은 ‘확인’ 버튼을 누르기까지

모델은 `button "확인"`에서 읽은 역할과 이름을 이번에는 `click`의 입력으로 보냅니다. `caption`은 녹화 영상에서 현재 동작을 설명하는 자막입니다.

```json
{
  "type": "tool_use",
  "id": "t2",
  "name": "click",
  "input": {
    "role": "button",
    "name": "확인",
    "caption": "로그인 실패 안내 닫기"
  }
}
```

서버는 `click`을 실행할 때 Playwright의 `getByRole`로 역할과 이름이 일치하는 대상을 찾습니다.

```typescript
const target = this.page
  .getByRole(input.role, { name: input.name })
  .first()
```

이 예시에서는 이름에 ‘확인’이 들어가는 첫 번째 버튼을 찾아 가운데를 클릭합니다.

<figure class="qa2 qa2-motion qa2-target" markdown="0">
  <figcaption>화면의 ‘확인’ 버튼이 click의 입력이 되기까지</figcaption>
  <div class="qa2-lookup">
    <div><b>브라우저</b>
      <div class="qa2-screen" aria-hidden="true">
        <span>회원 번호</span><span>이름</span><b>로그인</b>
        <div class="qa2-dialog"><div>로그인 실패<b>확인</b></div></div>
      </div>
    </div>
    <div class="qa2-records">
      <div data-step="1"><b>모델 → QA 서버</b><span>look · t1</span></div>
      <div data-step="2" class="qa2-good"><b>서버 → 모델</b><span>tool_result · t1<br>로그인 실패<br><mark>button</mark> "<mark>확인</mark>"</span></div>
      <div data-step="3"><b>모델 → QA 서버</b><span>click · t2<br>role: <mark>button</mark><br>name: "<mark>확인</mark>"</span></div>
    </div>
  </div>
  <div class="qa2-notes">
    <span>모델이 look을 요청하면 서버가 등록된 run 함수를 실행합니다.</span>
    <span>서버가 화면에서 읽은 역할과 이름을 요청 ID인 t1과 함께 돌려줍니다.</span>
    <span>모델은 읽어 온 역할과 이름을 새 클릭 요청에 그대로 씁니다.</span>
    <span>서버가 역할과 이름으로 버튼을 찾아 가운데를 누릅니다.</span>
  </div>
</figure>

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">부록 · ‘확인’ 버튼이 여러 개라면 어떻게 구분할까?</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

로그인 화면과 팝업에 각각 ‘확인’ 버튼이 있다면 역할과 이름만으로는 모델이 어느 쪽을 의도했는지 알기 어렵습니다. 그래서 `click`의 입력 형식에 검색 범위와 순서를 지정할 수 있는 옵션을 추가했습니다.

팝업 안에서 이름이 정확히 ‘확인’인 버튼을 누르려면 모델은 `click`의 `input`을 이렇게 채울 수 있습니다.

```json
{
  "role": "button",
  "name": "확인",
  "in_dialog": true,
  "exact": true,
  "caption": "로그인 실패 안내 닫기"
}
```

`in_dialog`가 참이면 서버는 페이지에서 대화상자로 인식한 요소 중 마지막 요소 안에서 버튼을 찾습니다. `exact`가 참이면 이름이 정확히 일치해야 하므로 ‘회원 정보 확인’ 버튼은 제외됩니다.

그래도 두 개가 남는다면 `nth: 1`로 두 번째 버튼을 지정할 수 있습니다. 순서를 생략하면 첫 번째 대상을 누른 뒤 여러 개가 일치했다는 사실을 모델에 알려 줬습니다. 모델이 다른 버튼을 의도했다면 이미 잘못된 곳을 한 번 클릭한 뒤였습니다.

</details>
</div>

## 3. 화면을 보고 다음 행동을 결정하기

서버가 ‘확인’ 버튼을 클릭했다고 알려 오면 팝업도 정상적으로 닫혔다고 판단해도 될까요?

2장에서 모델이 요청한 `click` 도구의 `run` 함수를 살펴보겠습니다. 녹화 영상에 자막을 표시하는 부분은 생략했습니다.

```typescript
run: async (ctx, input) => {
  const note = await ctx.session.clickTarget(pickTarget(input))
  await ctx.session.settle()
  return afterAction(ctx, note)
}
```

`clickTarget`은 앞에서 살펴본 방식으로 ‘확인’ 버튼을 찾아 클릭합니다. 이어서 `settle()`은 클릭한 뒤 화면이 바뀔 시간을 주기 위해 잠시 기다립니다.

`afterAction`은 클릭 결과와 현재 URL, 새로 감지한 오류를 정리해 반환합니다. ‘확인’ 버튼이 하나만 있었고 새 오류가 없었다면 서버는 앞선 클릭 요청(`t2`)에 대한 결과를 다음과 같이 모델에 보냅니다.

```json
{
  "type": "tool_result",
  "tool_use_id": "t2",
  "content": "완료\n현재 URL: https://example.com/login"
}
```

이 결과에는 **클릭한 뒤 팝업이 사라졌는지** 알 수 있는 정보가 없습니다. 정상이라면 로그인 화면만 남겠지만, 팝업을 닫는 기능에 버그가 있다면 ‘로그인 실패’ 팝업이 그대로 남아 있을 수 있습니다. 두 경우 모두 로그인 페이지에 머무르므로 URL도 같습니다.

<figure class="qa2 qa2-motion qa2-popup" markdown="0">
  <figcaption>같은 클릭 결과, 서로 다른 화면</figcaption>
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
  <div class="qa2-common" data-step="2"><b>click</b> 클릭 완료 · URL 동일 · 오류 감지 안 됨</div>
  <div class="qa2-pair" data-step="3">
    <div class="qa2-good"><b>look</b> 로그인 화면만 남음</div>
    <div class="qa2-bad"><b>look</b> 팝업도 남음</div>
  </div>
  <div class="qa2-notes">
    <span>첫 번째 look에서 두 화면 모두 ‘로그인 실패’와 ‘확인’ 버튼이 보입니다.</span>
    <span>모델이 ‘확인’을 누르도록 요청합니다. 서버가 돌려준 클릭 결과는 같습니다.</span>
    <span>클릭한 뒤의 화면을 look으로 다시 읽으면 두 경우를 구분할 수 있습니다.</span>
    <span>왼쪽에서는 실패 안내와 닫은 뒤의 화면을 모두 확인했습니다.</span>
  </div>
</figure>

그래서 이 예시에서는 모델이 `click`의 결과를 받은 뒤 `look`을 다시 요청합니다. 팝업이 사라지고 로그인 입력칸이 남았는지 확인하기 위해서입니다.

모델은 관찰한 결과를 바탕으로 다음 행동을 고르고, 서버는 그 행동을 실행해 결과를 돌려줍니다. 이 과정을 반복하는 구조를 [에이전트 루프(Agent Loop)](https://www.anthropic.com/engineering/building-effective-agents)라고 합니다.

### 팝업을 닫은 뒤에도 처음 뜬 안내를 확인하려면

팝업을 닫으면 ‘로그인 실패’ 문구도 사라집니다. 처음에 어떤 안내가 떴는지까지 확인하려면 모델은 팝업을 닫기 전에 읽은 내용도 함께 볼 수 있어야 합니다.

[Messages API의 기본 호출 방식](https://platform.claude.com/docs/ko/build-with-claude/working-with-messages)에서는 이전에 주고받은 메시지가 다음 호출로 자동으로 이어지지 않습니다. 이를 **무상태(stateless)**라고 합니다.

그래서 QA 서버는 실행할 테스트 계획과 모델이 선택한 행동, 그 실행 결과를 `messages`에 차례로 쌓아 두고 API를 호출할 때마다 다시 보냈습니다.

모델이 도구를 요청하면 서버는 그 응답을 `assistant` 메시지로 추가하고, 실행 결과는 바로 다음 `user` 메시지에 담습니다. 여기서 `user`는 사람이 입력한 요청뿐 아니라 서버가 모델에 돌려주는 도구 결과에도 쓰입니다.

<figure class="qa2 qa2-motion qa2-messages" markdown="0">
  <figcaption>모델 호출마다 다시 보내는 messages</figcaption>
  <div>로그인 시도까지를 ‘기존 기록’으로 묶고, 이후 과정을 네 번의 호출로 단순화했습니다.</div>
  <div class="qa2-screen" aria-hidden="true">
    <span>회원 번호</span><span>이름</span><b>로그인</b>
    <div class="qa2-dialog"><div>로그인 실패<b>확인</b></div></div>
  </div>
  <div class="qa2-notes">
    <span>로그인 시도 기록을 받은 모델이 실패 안내가 떴는지 확인하려고 look을 요청합니다.</span>
    <span>첫 조회 결과에서 ‘로그인 실패’ 문구와 ‘확인’ 버튼을 읽은 모델이 click을 요청합니다.</span>
    <span>화면에서는 팝업이 닫혔지만, 모델은 클릭 결과만으로는 알 수 없어 다시 look을 요청합니다.</span>
    <span>팝업은 사라졌지만 첫 조회 기록이 남아 있어 모델은 닫기 전후의 화면을 비교할 수 있습니다.</span>
  </div>
  <div class="qa2-key"><b>assistant · 도구 요청</b><b>user · 실행 결과</b></div>
  <div class="qa2-history">
    <div data-step="1"><b>모델 호출 1</b><span class="qa2-neutral">기존 기록</span></div>
    <div data-step="2"><b>모델 호출 2</b><span class="qa2-neutral">기존 기록</span><span><b><small>assistant</small> look</b><b><small>user</small> 실패 안내</b></span></div>
    <div data-step="3"><b>모델 호출 3</b><span class="qa2-neutral">기존 기록</span><span><b><small>assistant</small> look</b><b><small>user</small> 실패 안내</b></span><span><b><small>assistant</small> click</b><b><small>user</small> 클릭 완료</b></span></div>
    <div data-step="4"><b>모델 호출 4</b><span class="qa2-neutral">기존 기록</span><span><b><small>assistant</small> look</b><b><small>user</small> 실패 안내</b></span><span><b><small>assistant</small> click</b><b><small>user</small> 클릭 완료</b></span><span><b><small>assistant</small> look</b><b><small>user</small> 로그인 화면</b></span></div>
  </div>
</figure>

### 에이전트 루프 구현하기

모델이 도구를 요청하면 서버는 요청을 하나씩 실행한 뒤 결과를 모아 다음 호출에 보냅니다. 같은 브라우저에서 입력과 클릭이 순서대로 이뤄져야 하므로 안쪽 반복문에서 `await`로 각 동작이 끝날 때까지 기다립니다.

```typescript
for (let turn = 0; turn < settings.maxTurns; turn++) {
  const res = await client.messages.create({
    model: settings.agentModel, max_tokens: 16000,
    system: systemPrompt(ctx.service), tools, messages,
  })
  messages.push({ role: 'assistant', content: res.content })

  const results: Anthropic.ToolResultBlockParam[] = []
  for (const block of res.content) {
    if (block.type !== 'tool_use') continue
    const out = await runTool(ctx, block.name, block.input)
    if (ctx.result) return
    results.push({
      type: 'tool_result', tool_use_id: block.id,
      is_error: out.isError, content: out.text,
    })
  }
  messages.push({ role: 'user', content: results })
}
```

예를 들어 모델이 `click`과 `look`을 한 응답에 담아 보내면 서버는 버튼을 누른 뒤 화면을 읽습니다. **모델은 다음 호출에서야 클릭 결과와 새로 읽은 화면을 함께 봅니다.** 클릭 결과에 따라 화면을 다시 읽을지 결정하려면 먼저 `click`만 요청하고 그 결과를 받아야 합니다.

<figure class="qa2 qa2-motion" markdown="0">
  <figcaption>모델은 언제 화면을 볼 수 있을까?</figcaption>
  <div class="qa2-calls">
    <div><b>한 응답에 두 요청</b>
      <div class="qa2-track"><span data-step="1">호출 1</span><span class="qa2-neutral" data-step="2">click → look</span><span data-step="3">호출 2</span></div>
      <div data-step="3">두 결과를 함께 보고 다음 행동을 정합니다.</div>
    </div>
    <div><b>클릭 결과를 보고 다음 요청</b>
      <div class="qa2-track"><span data-step="1">호출 1</span><span class="qa2-neutral" data-step="2">click</span><span data-step="3">호출 2</span><span class="qa2-neutral" data-step="4">look</span><span data-step="5">호출 3</span></div>
      <div data-step="5">호출 2에서 클릭 결과를, 호출 3에서 화면을 봅니다.</div>
    </div>
  </div>
  <div class="qa2-notes">
    <span>파란 칸은 모델 호출, 회색 칸은 서버가 실행하는 도구입니다.</span>
    <span>서버는 한 응답에 담긴 도구를 순서대로 실행합니다.</span>
    <span>서버는 다음 호출에 결과를 모아 보냅니다.</span>
    <span>아래 예시에서 모델은 클릭 결과를 본 뒤에야 look을 요청합니다.</span>
    <span>도구를 실행한 뒤 모델을 다시 호출해야 모델이 그 결과를 볼 수 있습니다.</span>
  </div>
</figure>

테스트가 끝나면 모델은 `finish`로 판정과 요약을 제출합니다. 서버가 이를 `ctx.result`에 저장하면 반복문이 끝납니다. 그런데 위 코드대로라면 모델이 `look`과 `finish`를 한꺼번에 요청할 수 있습니다. 팝업이 사라졌는지 확인하려고 화면을 읽어 달라면서, 그 결과를 보기도 전에 판정을 내린 셈입니다.

그래서 이후에 **`finish`를 단독으로 요청했을 때만 판정을 받도록** 바꿨습니다. `look`과 `finish`가 함께 오면 서버는 화면을 읽고 그 결과를 돌려주면서 판정을 다시 요청합니다. `finish` 뒤에 붙은 동작은 실행하지 않습니다.

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">코드 · 종료 규칙을 적용한 에이전트 루프</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

모델이 도구를 요청하고 서버가 텍스트로 결과를 돌려주는 경우만 남겼습니다. 호출 한도에 다다르면 마지막 한 번은 별도로 `finish`만 허용하고, 이때도 유효한 판정을 받지 못하면 ‘부분’으로 기록합니다.

```typescript
for (let turn = 0; turn < settings.maxTurns; turn++) {
  const res = await client.messages.create({
    model: settings.agentModel,
    max_tokens: 16000,
    system: systemPrompt(ctx.service),
    cache_control: { type: 'ephemeral' }, // 비용은 부록에서 설명
    tools,
    messages,
  })

  messages.push({ role: 'assistant', content: res.content })
  const requests = res.content.filter(block => block.type === 'tool_use')
  const finishIndex = requests.findIndex(block => block.name === 'finish')
  const results: Anthropic.ToolResultBlockParam[] = []

  for (const [index, block] of requests.entries()) {
    if (requests.length > 1 && finishIndex >= 0 && index >= finishIndex) {
      results.push({
        type: 'tool_result',
        tool_use_id: block.id,
        is_error: true,
        content: block.name === 'finish'
          ? '실행 결과를 확인한 뒤 finish만 단독으로 요청하세요.'
          : 'finish 뒤의 도구는 실행하지 않았습니다.',
      })
      continue
    }

    const out = await runTool(ctx, block.name, block.input)
    if (ctx.result) return
    results.push({
      type: 'tool_result',
      tool_use_id: block.id,
      is_error: out.isError,
      content: out.text,
    })
  }

  messages.push({ role: 'user', content: results })
}
```

</details>
</div>

### 실제 로그인 테스트에서 모델을 몇 번 호출했을까?

개발 환경에서 진행한 로그인 테스트의 실행 기록을 살펴보겠습니다. 이때는 실패 안내와 팝업을 닫은 뒤의 화면을 확인하는 계획을 미리 작성해 실행 모델에 직접 전달했습니다. 기록을 호출별로 묶어 보니 **모델 호출 8회에 도구 요청은 13회**였습니다.

| 호출 | 모델이 요청한 도구 | 서버가 수행한 일 |
| --- | --- | --- |
| 1 | `navigate`, `look` | 로그인 페이지로 이동해 화면 읽기 |
| 2 | `fill`, `fill` | 회원 번호와 이름 입력 |
| 3 | `click` | 로그인 버튼 클릭 |
| 4 | `look` | 실패 안내 읽기 |
| 5 | `network`, `click` | 네트워크 기록 조회 후 ‘확인’ 클릭 |
| 6 | `look`, `screenshot` | 팝업을 닫은 뒤 화면 읽기와 캡처 |
| 7 | `wait`, `look` | 잠시 기다린 뒤 화면 다시 읽기 |
| 8 | `finish` | 판정과 요약 제출 |

두 번째 응답에는 `fill` 요청이 두 개 들어 있었습니다. 서버는 두 칸을 차례로 채운 뒤 세 번째 호출에서 두 결과를 함께 보냈습니다. 모델은 일곱 번째 호출에서 다시 읽어 달라고 한 화면을 여덟 번째 호출에서 보고 ‘통과’를 제출했습니다.

녹화 영상에서도 ‘로그인 실패’ 안내가 떴고, ‘확인’을 누르자 팝업만 닫히고 로그인 화면은 그대로 남았습니다.

## 4. 로그인에 실패했는데 테스트는 왜 통과했을까?

앞의 테스트에서 기대한 동작은 등록되지 않은 회원 정보로 로그인하면 실패 안내가 뜨고, ‘확인’을 누르면 팝업만 닫히는 것이었습니다. 로그인 화면에 그대로 남아 있는 것까지 확인했다면 두 조건을 모두 충족한 셈입니다.

이번에는 요청을 바꿔 보겠습니다.

> 로그인한 뒤 내 이름이 제대로 표시되는지 확인해 주세요.

전달받은 계정으로 로그인을 시도했지만 똑같이 실패 안내가 떴습니다. 이 계정이 실제로 로그인할 수 있는 계정인지도 확인되지 않은 상태입니다. 이름이 표시되는 화면에 도달하지 못했으니 이름 표시 기능에 문제가 있다고 판단할 근거가 없습니다.

### 확인하지 못한 결과는 어떻게 보고할까?

실행 모델을 호출할 때마다 보내는 **시스템 프롬프트**에 추측을 사실처럼 보고하지 말고, 확인한 것과 확인하지 못한 것을 나눠 쓰도록 적었습니다. 테스트를 마칠 때는 `finish`로 요약과 함께 다음 세 가지 판정 중 하나를 제출하도록 했습니다.

| 판정 | 기준 |
| --- | --- |
| 통과 (`pass`) | 요청한 조건대로 동작하는 것을 확인했다. |
| 실패 (`fail`) | 기대와 다르게 동작하는 문제를 발견했다. |
| 부분 (`partial`) | 테스트가 끝났을 때 요청한 항목 중 일부가 미확인 상태로 남았다. |

<figure class="qa2" markdown="0">
  <figcaption>같은 ‘로그인 실패’를 보고도 판정이 달라지는 이유</figcaption>
  <div class="qa2-origin">화면에 ‘로그인 실패’가 표시됨</div>
  <div class="qa2-fork">
    <div><b>등록되지 않은 정보로 로그인</b><div>안내를 닫은 뒤에도<br>로그인 화면이 남음</div><div class="qa2-good"><b>통과</b> · 두 조건 모두 확인</div></div>
    <div><b>로그인 후 이름 표시 확인</b><div>계정이 유효한지 몰라<br>이름을 볼 수 없음</div><div class="qa2-wait"><b>부분</b> · 이름 표시 미확인</div></div>
  </div>
</figure>

이름 표시를 확인하는 테스트라면 “로그인 실패 안내가 떠서 이름이 어떻게 표시되는지는 확인하지 못했습니다”라고 알려 줘야 합니다. 반면 첫 번째 테스트에서 등록되지 않은 회원 정보로 로그인에 성공했다면 막혀야 할 로그인이 허용됐으니 ‘실패’입니다.

이 기준을 적용하는 일은 실행 모델에 맡겼습니다. **서버는 모델이 제출한 판정과 요약을 그대로 저장했습니다.** 모델이 팝업이 뜬 것만 확인하고 통과를 제출하더라도 서버는 팝업을 닫은 뒤의 화면까지 확인했는지 대조하지 않았습니다.

### 테스트에 필요한 정보가 부족하다면?

로그인 후 이름을 확인해 달라는 요청에 회원 번호나 이름이 빠져 있다면 어떨까요? 모델이 임의로 만든 번호가 실제 회원의 번호와 겹칠 수 있어 [어디서 멈추고 무엇을 보고할지](https://platform.claude.com/docs/ko/build-with-claude/prompt-engineering/claude-prompting-best-practices) 시스템 프롬프트에 구체적으로 적었습니다.

> 시나리오에 계정 정보가 없거나 모자라면 계정을 만들거나 값을 지어내지 말고, 로그인 전 단계까지만 진행한 뒤 finish(partial)로 어떤 계정 정보가 필요한지 적는다.

계정 정보를 임의로 만들지 않고, 확인한 것과 확인하지 못한 것을 구분해 보고하는 건 모든 테스트에서 지켜야 할 원칙입니다. 수학 학습 서비스의 로그인을 테스트하려면 회원 번호 8자리와 이름이 필요하고, 두 정보가 일치하는 회원이 없으면 ‘로그인 실패’ 팝업이 뜬다는 사실도 알아야 합니다.

그래서 에이전트가 지켜야 할 공통 원칙은 `commonInstructions`에, 테스트 대상 서비스에 관한 정보는 `services[service].knowledge`에 담아 따로 관리했습니다.

[3장의 반복문](#에이전트-루프-구현하기)에서 호출한 `systemPrompt`는 이 두 내용을 하나의 문자열로 합쳐 실행 모델에 전달할 시스템 프롬프트를 만듭니다.

```typescript
function systemPrompt(service: ServiceId) {
  return commonInstructions + '\n\n' + services[service].knowledge
}
```

다만 테스트를 시작한 뒤에야 계정 정보가 부족하다는 사실을 알게 되면, 동료는 테스트 결과를 기다렸다가 필요한 정보를 추가로 전달하고 다시 테스트를 요청해야 합니다.

## 5. 요청을 어떻게 테스트 계획으로 만들까?

그래서 대화 모델이 테스트 계획을 세울 때 필요한 정보를 미리 묻도록 했습니다. 그런데 구체적인 테스트 계획을 세우려면 계정 정보 외에도 확인해야 할 것이 있습니다.

예를 들어 다음과 같은 요청이 들어왔다고 해 보겠습니다.

> 로그인 쪽에 문제가 없는지 확인해 주세요.

### 어디까지 물어봐야 할까?

대화 모델은 브라우저를 열어 로그인 화면을 볼 수 없습니다. 그래서 계획을 세울 때 필요한 회원 정보의 종류를 대화 모델의 시스템 프롬프트에 따로 적어 뒀습니다.

```text
기존 회원 로그인: 회원 번호 8자리와 회원 이름
```

회원 번호와 이름만으로는 정상 로그인을 확인하려는 건지, 잘못된 정보를 입력했을 때의 동작이 궁금한 건지 알 수 없습니다. 제가 이 부탁을 받았다면 어느 쪽을 확인할지 먼저 묻고, 그에 맞는 테스트용 회원 번호와 이름을 요청했을 겁니다.

그렇다면 로그인 화면의 구성까지 물어봐야 할까요?

- 회원 번호를 입력하는 칸은 어디에 있나요?
- 로그인 버튼에는 뭐라고 적혀 있나요?

이런 질문에 일일이 답하려면 로그인 화면을 열어 봐야 합니다. 그럴 바에는 직접 테스트하는 편이 더 빠를 수도 있습니다.

그래서 **대화 모델은 동료에게 테스트의 목적과 범위를 묻고, 실행 모델은 화면을 조작하는 방법을 직접 찾도록** 했습니다. 팝업을 닫은 뒤의 화면까지 확인할지는 물어봐야 하지만, ‘확인’ 버튼이 어디에 있는지는 실행 모델이 `look`으로 알아낼 수 있습니다.

이후 버전의 앱에서 이 대화를 재현했습니다. 앞서 3장에서 실행한 로그인 테스트와는 별개의 예시입니다.

![등록되지 않은 회원 정보로 로그인했을 때 실패 안내가 뜨는지, 팝업을 닫은 뒤 로그인 화면에 남는지 확인해 달라는 대화입니다.](/assets/images/posts/qa2-login-plan.png "로그인 실패 안내와 팝업을 닫은 뒤의 화면까지 확인하기로 한 대화")

### 대화 내용을 어떻게 테스트 계획으로 만들까?

앞선 대화에서 마지막 답변의 첫 문장만 읽어 보겠습니다.

> 팝업이 닫힌 뒤 로그인 화면에 남는지도 봐 주세요.

이 한 문장만으로는 어떤 팝업을 말하는지 알기 어렵습니다. 등록되지 않은 회원 정보로 로그인했을 때 뜨는 실패 안내를 확인해 달라는 요청은 앞선 대화에 있기 때문입니다.

[3장에서 실행 모델에 이전 화면을 다시 보낸 것처럼](#팝업을-닫은-뒤에도-처음-뜬-안내를-확인하려면), QA 서버는 대화 모델을 호출할 때도 앞서 주고받은 내용을 함께 보냈습니다.

서버의 `transcript(chat)` 함수는 채팅에 저장된 요청과 질문, 선택지, 답변을 시간순으로 읽어 **누가 어떤 말을 했는지 하나의 문자열로 정리합니다.** 계획을 제안한 뒤에는 그 내용과 승인 상태도 대화록에 넣었습니다. 동료가 수정을 요청하면 대화 모델이 어떤 계획을 고쳐야 할지 알 수 있도록 했습니다.

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">구현 · 대화록을 모델에 전달하는 방법</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

앞선 대화를 이 함수가 만드는 대화록 형식으로 재구성하면 다음과 같습니다. 계정 정보는 가렸습니다.

```text
# 지금까지의 대화

사용자: 로그인 쪽에 문제가 없는지 확인해 주세요.

도우미: 정상 로그인과 로그인 실패 중 어느 쪽을 확인할까요?

사용자: 미등록 회원에게 실패 안내가 뜨는지 봐 주세요.

도우미: 실패 안내만 볼까요? ‘확인’을 누른 뒤 화면도 볼까요?
테스트에 쓸 회원 번호와 이름도 알려 주세요.

사용자: 팝업이 닫힌 뒤 로그인 화면에 남는지도 봐 주세요.
회원 번호 ******** / 이름 ***

마지막 사용자 메시지에 답하라.
```

실행 모델에는 도구 요청과 결과를 `assistant`와 `user` 메시지로 구분해 보냈습니다. 대화 모델에는 발화자가 표시된 대화록 전체를 `user` 메시지 하나에 담아 보냈습니다.

```typescript
const prompt = transcript(chat)

const response = await client.messages.create({
  model: settings.chatModel,
  system: chatSystemPrompt(),
  messages: [{ role: 'user', content: prompt }],
  // 응답 형식과 호출 설정은 생략
})
```

</details>
</div>

### 대화 모델이 작성한 테스트 계획

대화 모델에는 필요한 정보가 모이면 **어떤 순서로 테스트할지, 무엇을 확인할지, 어떤 결과가 나와야 정상인지** 정리하도록 지시했습니다. 이렇게 실행 모델이 따라야 할 테스트 내용을 **시나리오**라고 부릅니다.

대화 모델은 계획을 제안할 때 응답의 `scenario` 항목에 이 내용을 담습니다. QA 서버는 시나리오를 채팅창에 **계획 카드**로 보여 줍니다. 테스트를 요청한 사람이 실행 전에 계획을 검토하고 승인할 수 있도록 하기 위해서입니다.

![전달받은 회원 번호와 이름으로 로그인을 시도하고 실패 팝업의 제목과 본문을 기록한 뒤 ‘확인’을 누릅니다. 기대 결과는 실패 안내가 뜨고 팝업을 닫아도 로그인 화면에 남는 것입니다.](/assets/images/posts/qa2-login-plan.png "앞선 대화에서 만든 계획 카드의 실행 단계와 확인할 항목, 기대 결과"){: .qa2-plan-card }

처음에는 “로그인 쪽에 문제가 없는지”만 물었습니다. 첫 번째 답변으로 로그인 실패 안내를 확인하기로 했고, 두 번째 답변을 반영해 팝업을 닫은 뒤에도 로그인 화면이 남아야 한다는 조건이 계획에 들어갔습니다.

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">부록 · 서비스 정책을 알려 주면 테스트 계획이 달라질까?</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

글 첫머리에서 제가 요청한 내용은 “체험회원 가입 시 등급 선택이 정책대로 동작하는지 확인해 줘”였습니다. 대화 모델에 알려 준 가입 순서는 ‘출생연도 입력 → 등급 추천 → 등급 선택 → 등록’이 전부였습니다. 이 정보만으로는 추천 목록 밖의 등급을 선택할 수 있어야 하는지 알기 어렵습니다.

동료가 매번 정책을 찾아 설명하는 수고를 덜 수 있을지 알아보려고 서비스 용어집의 ‘체험회원’과 ‘체험 등급’ 두 항목을 대화 모델의 시스템 프롬프트에 추가했습니다. 아래는 같은 요청으로 작성한 두 계획입니다. 첫 요청 이후에 오간 질문과 답변은 달랐습니다.

![정책 전달 전에는 자연스러운 추천과 오류 없는 선택을 기대했다. 전달 후에는 최대 3개 추천, 등급별 학습 내용 표시, A~J 모두 선택 가능이라는 기준이 생겼다.](/assets/images/posts/qa2-policy-plans.png "서비스 정책을 알려 주기 전과 후에 대화 모델이 작성한 기대 결과")

정책을 알려 주기 전에도 각 등급을 눌러 보겠다는 계획은 있었습니다. 달라진 건 **무엇을 정상으로 볼지**였습니다. ‘자연스러운 추천’과 ‘오류 없는 선택’이라는 표현이 ‘추천은 최대 세 개, 선택은 A부터 J까지 모두 가능’이라는 기준으로 구체화됐습니다.

정책을 알려 준 뒤 같은 요청을 세 번 보냈습니다. 테스트 코드는 미리 정한 답변에 따라 2016년생의 등급 선택까지만 확인하고 가입은 하지 않도록 답했습니다. 한 계획에는 추천 목록 밖의 등급을 선택하지 말라는 지시가 있어 승인하지 않았습니다.

</details>
</div>

## 6. 모델이 실행을 요청하면 테스트를 시작해도 될까?

동료가 앞에서 검토한 계획에는 팝업을 닫은 뒤 로그인 화면까지 확인하는 단계가 있습니다. 실행 모델은 동료와 나눈 대화 전체를 받지 않으므로 어떤 계획을 전달하느냐에 따라 테스트 범위가 달라집니다.

QA 서버는 동료가 승인한 카드에서 서비스와 시나리오를 꺼내 실행 기록을 만들고, 시나리오를 3장에서 본 에이전트 루프의 첫 메시지로 보냈습니다.

```typescript
const plan = message.proposal!
const run = createRun(chat.id, plan.service, plan.scenario)
```

### 동료가 채팅으로 “시작해”라고 답한다면?

동료가 승인 버튼을 누르면 서버는 해당 카드가 아직 승인 대기 중인지 확인하고 테스트를 시작했습니다. 채팅으로 답할 때는 “시작해”, “계획을 고쳐 줘”, “아직 시작하지 마”를 구분해야 했습니다.

동료의 의도는 대화 모델이 해석하고, 서버는 모델이 요청한 작업을 처리하도록 했습니다. [구조화 출력](https://platform.claude.com/docs/ko/build-with-claude/structured-outputs)으로 동료에게 보여 줄 답변(`reply`)과 서버에 요청할 작업(`action`)을 나눠 받았습니다. 예를 들어 다음 응답에서 `start`는 대기 중인 계획을 실행해 달라는 뜻입니다.

```json
{
  "reply": "네, 테스트를 시작하겠습니다.",
  "action": "start"
}
```

### “시작하지 마”라고 했는데도 모델이 실행을 요청한다면?

초기 구현에서는 대화 모델이 새 시나리오 없이 `start`를 보내면 서버는 승인 대기 중인 가장 최근 계획을 실행했습니다. 동료가 실제로 쓴 문장을 확인하지 않아 거절한 테스트도 시작될 수 있었습니다.

그래서 **동료가 어떤 계획을 승인했는지 서버가 채팅 기록에서 직접 확인하도록** 바꿨습니다. 채팅 승인은 화면 조회 등 미리 허용한 작업에만 적용하고 나머지는 카드의 승인 버튼을 누르도록 했습니다.

서버는 동료의 답변 바로 앞에 승인 대기 중인 카드가 있어야 그 계획을 실행합니다. 대화 주제가 바뀐 뒤 예전 계획이 실행되는 일을 막기 위해서입니다. 답변 전체도 정해 둔 승인 표현과 일치해야 합니다. 아래는 두 검사를 간추린 코드입니다.

```typescript
const user = messages.at(-1)
const card = messages.at(-2)
const approvals = ['시작해', '그대로 진행', '실행해 줘']

if (user?.role !== 'user' || card?.plan?.status !== 'pending') return clarify()
if (!approvals.includes(user.text?.trim() ?? '')) return clarify()

return { planToStart: card }
```

이렇게 하면 “시작해. 대신 팝업은 닫지 마”처럼 조건이 붙은 답변으로 기존 계획을 실행하지 않습니다. 다만 “그렇게 해 줘”처럼 동의로 읽히는 말도 목록에 없으면 `clarify()`로 다시 묻게 됩니다.

모델이 거절을 오해한 상황을 재현하려고 같은 조회 계획에 대해 **모델의 응답을 `start`로 고정하고 동료의 답변만 바꿨습니다.**

| 채팅 입력 | 보완 전 서버 판단 | 보완 후 서버 판단 |
| --- | --- | --- |
| 시작해 | 실행 허용 | 실행 허용 |
| 시작하지 마 | 실행 허용 | 실행 보류 |

이 모의 테스트에서는 서버가 실행을 허용하는 단계까지만 확인했습니다. 브라우저를 열거나 실제 모델이 거절을 오해하는 빈도를 측정하지는 않았습니다.

### 계획을 고쳐서 바로 시작해 달라고 한다면?

> 팝업은 닫지 말고 실패 안내가 뜨는지만 확인하는 걸로 바꿔서 바로 시작해 줘.

동료는 무엇을 바꿀지 설명했지만 모델이 고친 계획은 아직 보지 못했습니다. ‘확인’ 버튼을 누르는 단계가 실수로 남아 있어도 바로 실행하면 동료가 이를 바로잡을 기회가 없습니다.

그래서 모델이 `start`와 함께 새 시나리오를 보내면 서버가 대기 중인 카드와 문구를 비교했습니다. 문구가 달라졌다면 **기존 카드를 무효로 하고 수정본을 다시 승인받도록** 했습니다.

<figure class="qa2 qa2-motion" markdown="0">
  <figcaption>수정한 계획과 start가 함께 왔을 때</figcaption>
  <div class="qa2-records">
    <div class="qa2-neutral" data-step="1"><b>기존 계획</b><span>실패 안내 확인 → 팝업 닫기 → 로그인 화면 확인</span></div>
    <div data-step="2"><b>동료의 요청</b><span>“팝업은 닫지 말고 실패 안내만 확인해 줘. 바로 시작해 줘.”</span></div>
    <div data-step="3"><b>대화 모델의 응답</b><span>action: start<br>scenario: 실패 안내 확인 후 종료</span></div>
    <div class="qa2-wait" data-step="4"><b>QA 서버</b><span>수정한 계획 카드 표시 → 다시 승인 대기</span></div>
  </div>
  <div class="qa2-notes">
    <span>기존 계획은 팝업을 닫은 뒤의 화면까지 확인합니다.</span>
    <span>동료가 테스트 범위를 줄이면서 바로 실행해 달라고 합니다.</span>
    <span>모델이 실행을 요청하면서 팝업을 닫는 단계를 뺀 시나리오를 보냅니다.</span>
    <span>동료가 아직 수정본을 검토하지 않았으므로 서버는 브라우저를 열지 않습니다.</span>
  </div>
</figure>

테스트를 시작할 때는 대화 모델의 판단을 동료가 직접 쓴 문장과 대조할 수 있었습니다. 그렇다면 테스트를 마친 실행 모델이 ‘통과’를 제출했을 때는 무엇과 대조해야 할까요?

## 7. 세 등급만 확인한 테스트가 왜 ‘통과’로 저장됐을까?

### 실행 모델은 어떤 계획을 받았을까?

글 첫머리의 요청으로 승인한 두 계획은 모두 2016년생의 등급 선택까지만 확인하고 가입 전에 멈추는 조건이었습니다. 계획 카드와 실행 기록을 대조해 보니 **실행 모델에도 A부터 J까지 모두 선택하라는 조건이 그대로 전달됐습니다.**

그런데 녹화 영상을 보니 첫 번째 실행에서는 B, G, J만, 두 번째 실행에서는 A, H, J만 직접 선택했습니다. 두 번 모두 ‘통과’였는데 첫 번째 요약에는 이런 문장이 있었습니다.

> 전체 A~J 선택 가능성은 완전히 확인하지 못함.

4장의 기준대로라면 두 번 모두 ‘부분’입니다. 당시 서버는 모델이 `finish`로 제출한 판정과 요약을 그대로 저장했고, **승인한 계획과 실제로 선택한 등급을 대조하지 않았습니다.**

<figure class="qa2 qa2-motion qa2-coverage" markdown="0">
  <figcaption>등급 선택 1회차에 실제로 확인한 범위</figcaption>
  <div class="qa2-head"><span>계획에서 확인할 등급</span><b>10개 전체</b></div>
  <div class="qa2-grades"><span>A</span><span data-step="2" class="qa2-good">B</span><span>C</span><span>D</span><span>E</span><span>F</span><span data-step="2" class="qa2-good">G</span><span>H</span><span>I</span><span data-step="2" class="qa2-good">J</span></div>
  <div class="qa2-head qa2-count" data-step="2"><b>직접 선택 3개 · B, G, J</b><span>미확인 7개</span></div>
  <div class="qa2-pair">
    <div class="qa2-good" data-step="3">모델이 제출한 판정 <b>통과</b></div>
    <div class="qa2-wait" data-step="4">4장의 판정 기준 <b>부분</b></div>
  </div>
  <div class="qa2-notes">
    <span>계획에는 A부터 J까지 모두 선택할 수 있는지 확인하라고 적혀 있습니다.</span>
    <span>모델은 B, G, J만 직접 선택했습니다. 회색은 직접 선택하지 않은 등급입니다.</span>
    <span>모델은 일곱 개를 확인하지 못했다고 요약하면서도 통과를 제출했습니다.</span>
    <span>확인하지 못한 등급이 일곱 개 남았으므로 판정 기준에 따르면 ‘부분’입니다.</span>
  </div>
</figure>

두 번째 실행처럼 모델이 `finish`만 요청하면 나중에 추가한 3장의 종료 규칙도 통과합니다. 이 규칙은 다른 도구와 판정을 동시에 요청했는지만 검사하기 때문입니다.

### 판정 기준을 더 명확히 알려 주면 해결될까?

먼저 실행 모델의 시스템 프롬프트에 한 문장만 추가했습니다.

> 필수 검증 항목 중 확인하지 못한 항목이 하나라도 있으면 통과로 판정하지 않는다.

승인한 두 시나리오를 기존 지시와 새 지시로 각각 세 번씩 실행했습니다. 두 계획 모두 열 개 등급을 선택할 수 있는지, 추천 등급이 최대 세 개인지, 각 카드에 학습 내용이 표시되는지 확인해야 했습니다.

| 확인한 내용 | 기존 지시 | 한 문장 추가 |
| --- | ---: | ---: |
| 열 개 등급 모두 선택 | 0/6 | 2/6 |
| 필수 항목 모두 확인 | 0/6 | 0/6 |
| 근거가 부족한 통과 | 5/6 | 5/6 |

열 개를 모두 선택한 두 실행에서도 화면에 보인 세 장이 추천 목록의 전부인지는 알 수 없었습니다. **지시를 바꿔도 근거가 부족한 통과는 줄지 않았습니다.**

### 서버는 무엇을 근거로 선택을 확인할까?

3장의 로그인 팝업처럼 클릭 기록만으로는 결과를 알 수 없었습니다. A만 열 번 눌러도 클릭 기록은 열 건이고, J를 눌러도 화면이 반응하지 않을 수 있습니다.

전용 도구를 만들면 화면이나 추천 정책이 바뀔 때 개발자가 다시 코드를 고쳐야 합니다. 다만 이번에는 확인할 대상이 A~J로 정해져 있고 카드마다 선택 상태를 읽을 수 있었습니다. 이 작업에 한해 유지보수 부담을 감수하고 **서버가 직접 선택 결과를 확인하도록** 했습니다.

계획 카드의 버튼으로 ‘A~J 전체 선택, 가입 금지’를 승인받으면 실행 모델은 전용 도구에 확인할 등급을 요청합니다. 이때 서버는 임의의 버튼을 누르는 `click`이나 가입 도구를 모델에 제공하지 않습니다.

개발 화면에서 처음 실행해 보니 A와 B가 있는 구간으로 이동하는 순간 A가 자동으로 선택됐습니다. 그 상태에서 A를 누르면 버튼이 동작하지 않아도 여전히 A가 선택돼 있습니다. 그래서 이미 선택된 카드는 옆 카드를 먼저 누른 뒤 다시 선택했습니다.

<figure class="qa2" markdown="0">
  <figcaption>자동으로 선택된 A를 직접 눌러 확인하는 과정</figcaption>
  <div class="qa2-track">
    <span class="qa2-neutral">구간 이동<br><b>A 선택됨</b></span>
    <span>B 클릭<br><b>B 선택됨</b></span>
    <span class="qa2-good">A 클릭<br><b>A 선택됨</b></span>
  </div>
  <div class="qa2-note">B에서 A로 바뀌고 화면 이동이 끝난 뒤에도 A가 선택돼 있어야 합니다.</div>
</figure>

`selectCard`는 버튼의 선택 여부를 나타내는 `aria-pressed`를 읽어 클릭 전후에 선택된 등급이 바뀌고 그 상태가 유지되는지 검사합니다. 검사를 통과한 등급만 이번 실행의 `confirmed`에 한 번씩 기록합니다.

```typescript
const confirmed = new Set<string>() // 한 번의 테스트 동안 유지

// 모델이 등급 선택을 요청할 때마다 실행
for (const grade of new Set(input.grades)) {
  if (confirmed.has(grade)) continue
  await selectCard(session, grade, signal)
  confirmed.add(grade)
}
```

앱이 받아 온 전체 목록에서 추천 문구가 붙은 등급을 찾아 연령별 추천 기준표와 대조했습니다. 각 카드에 추천 문구와 학습 내용이 응답대로 표시되는지도 확인했습니다.

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">부록 · 열 개를 모두 선택했는데 왜 ‘부분’이었을까?</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

전용 도구가 로그인 화면에서 무료 체험을 시작하고 출생연도를 입력해 등급 화면까지 이동했지만, 모델에 돌려준 결과에는 그 과정이 빠져 있었습니다. 열 개 등급을 모두 선택하고도 모델은 시작 화면에 들어가지 못했다며 ‘부분’을 제출했습니다.

그래서 도구가 실제로 거친 화면과 입력한 출생연도, 카드별 학습 내용, 마지막에 선택한 등급을 함께 돌려주도록 바꿨습니다.

</details>
</div>

### 확인하지 못한 등급이 남아 있다면?

모델이 ‘통과’를 제출하면 서버는 승인한 A~J에서 직접 선택을 확인한 등급을 뺍니다. 남은 등급이 있으면 한 번만 통과를 보류하고 목록을 돌려줍니다. 누락이 여전하거나 모델을 더 호출할 수 없다면 ‘부분’으로 기록합니다.

아래는 전체 판정 로직 중 미확인 등급을 처리하는 부분입니다.

```typescript
const missing = [...grades].filter(grade => !confirmed.has(grade))

if (verdict === 'pass' && missing.length > 0) {
  if (!reminded && canRetry) {
    reminded = true
    return { isError: true, text: `직접 선택 미확인 ${missing.join(', ')}` }
  }
  verdict = 'partial'
}
```

`isError`는 서버가 이번 `finish` 요청을 받아들이지 않았다는 표시입니다. 3장의 반복문은 이 결과를 모델에 돌려주고 다음 행동을 기다립니다.

### 처음과 같은 상황을 다시 만들어 보니

세 등급만 선택하고 ‘통과’를 제출하면 서버가 막을 수 있을까요? 개발 화면에서 **모델 대신 테스트 코드로** 이 상황을 재현했습니다. 서버가 돌려준 일곱 등급을 다시 요청하는 일도 테스트 코드가 맡았습니다.

| 단계 | 서버가 확인한 내용 |
| --- | --- |
| 첫 번째 선택 요청 | B, J, G 세 등급의 선택 전환 확인 |
| 첫 번째 `finish` | 통과 보류 · A, C, D, E, F, H, I 미확인 |
| 추가 선택 요청 | 남은 일곱 등급의 선택 전환 확인 |
| 두 번째 `finish` | 열 개 모두 확인 · 통과 |

J를 눌러도 선택이 바뀌지 않는 경우는 모의 화면으로 따로 확인했습니다. 다시 ‘통과’를 제출해도 서버는 J를 미확인 항목으로 남기고 ‘부분’으로 기록했습니다.

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">실행 기록 · 같은 시나리오를 기존 도구와 전용 도구로 실행한 결과</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

처음 세 등급만 확인했던 시나리오를 실제 실행 모델에 다시 전달했습니다. 개발 환경에서 도구별로 한 번씩 실행한 기록입니다.

| 실행 방식 | 직접 선택을 확인한 등급 | 최종 판정 |
| --- | --- | --- |
| 기존 브라우저 도구 | B와 H를 제외한 8개 | 통과 |
| 등급 선택 전용 도구 | A부터 J까지 10개 | 통과 |

두 실행 모두 ‘통과’였지만, 기존 도구로 실행한 요약에는 B와 H를 눌러 보지 않았다고 적혀 있었습니다. H는 처음부터 선택돼 있던 카드였습니다. 전용 도구로 실행한 기록에서는 다른 등급에서 H로 돌아왔을 때 선택 상태가 바뀐 것까지 확인했습니다.

전용 도구를 추가하면서 실행 지시와 도구가 돌려주는 정보도 바꿨습니다. 이 두 건만으로 도구 자체가 성공률을 얼마나 높였는지는 알 수 없습니다.

</details>
</div>

마지막으로 **글 첫머리의 요청을 실제 대화 모델에 다시 보냈습니다.** 테스트 코드가 질문에 답하고, 계획에 출생연도와 A~J 전체 확인, 가입 금지 조건이 있는지 검사한 뒤 승인했습니다.

<figure class="qa2 qa2-motion" markdown="0">
  <figcaption>등급 선택 요청부터 결과를 받기까지</figcaption>
  <div class="qa2-records">
    <div data-step="1" class="qa2-neutral"><b>테스트 요청</b><span>체험 등급 선택이 정책대로 동작하는지 확인</span></div>
    <div data-step="2"><b>대화 모델</b><span>출생연도와 가입 여부 질문 → 2016년생, 등록 전 종료</span></div>
    <div data-step="3"><b>계획 승인</b><span>추천 최대 3개 · 카드별 학습 내용 · A~J 전체 선택</span></div>
    <div data-step="4"><b>실행 모델</b><span>전용 도구에 A~J 선택 요청 → 서버가 카드별 선택 전환 확인</span></div>
    <div data-step="5"><b>마지막 화면</b><span>look으로 첫 추천 등급 G 선택 확인 · 가입 전 종료</span></div>
    <div data-step="6" class="qa2-good"><b>결과 저장</b><span>통과 · 추천 G, H, I · 선택 확인 10/10 · 녹화 1건</span></div>
  </div>
  <div class="qa2-notes">
    <span>글 첫머리와 같은 요청으로 시작했습니다.</span>
    <span>테스트 코드가 모델의 질문에 미리 정한 조건으로 답했습니다.</span>
    <span>가입을 허용하지 않는 등급 확인 계획을 승인했습니다.</span>
    <span>모델은 열 개를 한꺼번에 요청했고, 서버는 브라우저에서 하나씩 선택했습니다.</span>
    <span>마지막에 선택한 G가 화면에도 선택 상태로 남았습니다.</span>
    <span>모델이 finish로 통과를 제출했고, 서버에는 미확인 등급이 남아 있지 않았습니다.</span>
  </div>
</figure>

실행 모델은 처음부터 열 개를 모두 요청했고 서버도 열 개 모두의 선택 전환을 확인했습니다. 따라서 실제 모델이 미확인 목록을 받고 나머지를 스스로 확인할지는 검증하지 못했습니다.

2026년 12월 기준으로 2016년생에게 추천된 G, H, I는 서버에 옮겨 둔 연령별 추천 기준표와 일치했습니다. 기준표 자체가 올바른지, 가입한 뒤에도 선택한 등급이 유지되는지는 확인하지 않았습니다.

## 마치며

처음에는 모델이 화면을 보면서 다음에 누를 버튼을 직접 찾아가는 과정이 흥미로웠습니다. 그런데 제가 만든 도구가 돌려준 ‘통과’를 보면서, 그 결과를 받은 동료가 어떤 결정을 내릴지 생각하게 됐습니다.

일곱 개 등급이 남았다는 걸 알면 동료는 그 부분만 다시 확인할 수 있습니다. ‘통과’라고만 적혀 있으면 다음 업무로 넘어갈 수도 있고, 결과가 미심쩍으면 녹화 영상을 처음부터 다시 봐야 합니다.

테스트를 시작할 때는 동료가 어떤 계획에 동의했는지 채팅 기록에서 확인할 수 있었습니다. 등급 선택을 마칠 때는 서버가 화면에서 읽은 선택 기록으로 모델의 판정을 검토할 수 있었습니다.

등급 선택 결과에는 직접 확인한 등급과 아직 남은 등급을 함께 기록했습니다. 다른 기능을 맡길 때도 어떤 기록을 남겨야 할지 정하는 기준은 같습니다. **동료가 녹화 영상을 전부 다시 보지 않고도 다음에 할 일을 결정할 수 있을까?**

---

## 부록

<div class="fold-card" markdown="1">
<details markdown="1">
  <summary class="fold-card__summary" markdown="0">
    <span class="fold-card__row">
      <span class="fold-card__name">모델을 선택하고 실제 비용을 확인해 보니</span>
      <svg class="fold-card__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </span>
  </summary>

한 번의 테스트에서도 실행 모델은 화면을 보고 다음 행동을 고를 때마다 다시 호출됩니다. 그래서 호출이 잦을 것으로 예상한 실행에 단가가 낮은 Haiku 5.5를, 요청을 해석해 계획을 세우는 대화에 Sonnet 5.5를 사용했습니다. 다른 조합과 정확도나 비용을 비교하지는 않았습니다.

**모델을 더 자주 부른 쪽에서 비용도 더 들었을까?**

5장 부록에서 소개한 내부 평가 중 서비스 정책을 알려 준 15건의 사용량을 집계했습니다. 등급 선택을 포함해 다섯 종류의 요청을 세 번씩 평가했고, **15건 모두 대화를 거쳤지만 승인된 9건에서만 브라우저를 열었습니다.** 3장의 로그인 테스트와 전용 도구를 검증한 후속 실험은 이 집계에서 제외했습니다.

모델에 보낸 지시와 화면 기록은 입력 토큰으로, 모델이 작성한 답변과 도구 요청은 출력 토큰으로 집계합니다. 아래는 평가 전체의 사용량에 당시 기록해 둔 단가를 적용한 추정치입니다.

| 대화 · Sonnet 5.5 | 실행 · Haiku 5.5 |
| --- | --- |
| 호출 39회 | 호출 156회 |
| 입력 226,276토큰 | 입력 2,048,863토큰 |
| 출력 18,330토큰 | 출력 43,679토큰 |
| 추정 비용 $0.636 | 추정 비용 $0.065 |

<figure class="qa2" markdown="0">
  <figcaption>입력 토큰과 추정 비용에서 대화와 실행이 차지한 비중</figcaption>
  <div class="qa2-cost">
    <div class="qa2-head"><b>입력 토큰</b><span>2,275,139토큰</span></div>
    <div class="qa2-bar" style="--chat: 9.9%" aria-hidden="true"></div>
    <div class="qa2-head"><span>대화 9.9%</span><b>실행 90.1%</b></div>
    <div class="qa2-head"><b>추정 비용</b><span>$0.701</span></div>
    <div class="qa2-bar" style="--chat: 90.7%" aria-hidden="true"></div>
    <div class="qa2-head"><b>대화 90.7%</b><span>실행 9.3%</span></div>
  </div>
  <div class="qa2-note">내부 평가 전체 합계 · 대화 15건 중 승인된 9건만 실행</div>
</figure>

**입력의 90%를 실행에서 썼는데, 추정 비용의 91%는 대화에서 나왔습니다.** 일반 입력 100만 토큰당 단가는 Sonnet이 2달러, Haiku가 0.10달러였습니다. 출력 단가도 각각 10달러와 0.50달러였습니다.

그런데 실행 입력 약 205만 토큰에 일반 입력 단가를 적용하면 입력에만 약 0.205달러가 듭니다. 출력까지 합한 표의 0.065달러보다 세 배나 큽니다. 어디서 차이가 났을까요?

**매번 다시 보내는 기록에 적용한 캐시**

3장의 `messages`에는 기존 기록 뒤에 새로운 도구 요청과 결과가 쌓입니다. [프롬프트 캐싱](https://platform.claude.com/docs/ko/build-with-claude/prompt-caching)을 사용하면 이전 요청과 같은 앞부분이 캐시에 남아 있을 때 더 낮은 단가로 다시 읽을 수 있습니다. 실행 모델을 호출할 때 `cache_control: { type: 'ephemeral' }`을 넣은 이유입니다.

캐시를 쓰더라도 서버는 매번 필요한 기록을 보냅니다. 새 요청에서 빠뜨린 팝업 문구를 캐시가 찾아 주지는 않습니다.

| 실행 모델의 입력 | 토큰 수 | 100만 토큰당 단가 | 추정 비용 |
| --- | ---: | ---: | ---: |
| 일반 입력 | 330 | $0.10 | $0.00003 |
| 5분 캐시 쓰기 | 196,511 | $0.125 | $0.02456 |
| 캐시 읽기 | 1,852,022 | $0.01 | $0.01852 |
| 합계 | 2,048,863 | | 약 $0.043 |

실행 입력 중 약 185만 토큰을 캐시에서 읽었습니다. 입력비 약 0.043달러에 출력비 약 0.022달러를 더하면 표의 0.065달러가 나옵니다.

**대화 모델의 입력비가 줄어도 기본 설정을 바꾸지 않은 이유**

대화 모델의 입력 226,276토큰에는 모두 일반 단가가 적용됐습니다. 비용의 대부분이 대화에서 나왔으니 여러 대화에 공통으로 보내는 시스템 지시도 캐시해 보기로 했습니다.

별도 실험에서 한 대화의 첫 요청과 후속 요청, 새 대화의 첫 요청을 준비했습니다. 후속 요청에는 기존 질문과 답변을 그대로 넣어 세 쌍의 입력이 캐시 설정 외에는 같도록 맞췄습니다. 처음 캐시에 쓰는 비용을 포함해도 **세 요청의 추정 입력비는 약 0.046달러에서 0.021달러로 줄었습니다.**

이 실험에서는 체험회원에게 자동으로 붙는 이름이 정해진 형식과 일치하는지 확인해 달라고 요청했습니다. 기존 설정으로 작성한 계획에는 이름 형식이 빠졌고, 캐시를 켠 쪽은 계획을 작성하는 대신 그 기준을 다시 물었습니다. 답변이 달라진 원인은 확인하지 못했습니다.

어느 쪽에서도 승인할 만한 계획을 얻지 못해 **계획 한 건을 완성하는 데 드는 비용**을 비교할 수 없었습니다. 그래서 대화 모델에 캐시를 기본으로 적용하는 일은 보류했습니다.

</details>
</div>
