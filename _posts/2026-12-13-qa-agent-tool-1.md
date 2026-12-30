---
header:
  teaser: /assets/images/posts/qa-agent-tool-1-v2.webp
  og_image: /assets/images/posts/qa-agent-tool-1-v2.webp
  og_image_alt: "‘QA’ 말풍선 아래 살피가 겹겹이 쌓인 수학 문제 화면을 살펴본다. 커서가 ‘6 + 4’의 답으로 10을 고른다."

title: "3일 만에 만든 QA 에이전트 시제품, 동료들의 수고를 덜었을까? (1)"
series: "AI 에이전트 QA 도구"
excerpt: "수학 학습 서비스에서 완료 안내 하나를 확인하려고 수십 문제를 다시 푸는 수고를 덜고 싶었습니다. 3일 만에 만든 시제품에 문제 풀이를 맡기니, 이번에는 에이전트가 끝까지 풀기를 한참 기다려야 했습니다. 이 시간을 줄이면 검수도 더 빨리 끝낼 수 있을까요?"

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
last_modified_at: 2026-12-23

published: true
---

<link rel="stylesheet" href="/assets/css/qa-agent-tool-1.css">

<script defer src="/assets/js/qa-agent-tool-1.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

제가 개발하던 수학 학습 서비스에서는 과제 하나를 끝내려면 보통 30~40문제를 풀어야 했습니다. 기획자가 학습자에게 배정된 40문제짜리 과제를 직접 풀어 본다고 해 보겠습니다. 마지막 답을 제출했는데 학습 완료 안내가 뜨지 않습니다.

<figure class="qa1" markdown="0">
  <figcaption>40번 답을 제출한 직후, 무엇이 달랐을까?</figcaption>
  <div class="qa1-pair">
    {% for state in (1..2) %}
    <div class="qa1-screen">
      <div class="qa1-head"><b>{% if state == 1 %}기대했던 화면{% else %}버그가 난 화면{% endif %}</b>40 / 40</div>
      <div class="qa1-sum">6 + 4 = ?</div>
      <div class="qa1-choices" aria-hidden="true"><span>9</span><span class="qa1-picked">10</span><span>11</span></div>
      {% if state == 1 %}
      <div class="qa1-finish">✓ 학습 완료!</div>
      {% else %}
      <div class="qa1-finish qa1-red">완료 안내가 뜨지 않음</div>
      {% endif %}
    </div>
    {% endfor %}
  </div>
  <div class="qa1-note">설명을 위해 학습 화면을 재구성했습니다.</div>
</figure>

개발자가 버그를 고친 뒤, 기획자는 완료 안내가 제대로 뜨는지 다시 확인하려고 합니다. 그런데 이미 끝낸 과제를 열어 봐도 마지막 답을 제출하는 순간으로 돌아갈 수는 없습니다. 과제를 새로 시작하니 화면에 첫 번째 문제가 나옵니다.

**확인하고 싶은 건 화면 하나인데, 거기까지 가려면 방금 풀었던 문제를 처음부터 또 풀어야 합니다.**

<figure class="qa1 qa1-motion" id="qa1-retry" markdown="0">
  <figcaption>마지막 답을 제출한 순간으로 돌아가려면?</figcaption>
  <div class="qa1-pair qa1-again">
    {% for attempt in (1..2) %}
    {% if attempt == 2 %}
    <div class="qa1-bridge">끝낸 과제를 다시 열어도<br>마지막 답은 다시 제출할 수 없음</div>
    {% endif %}
    <div>
      <b class="qa1-tag">{% if attempt == 1 %}첫 검수{% else %}버그 수정 후{% endif %}</b>
      <div class="qa1-screen">
        <div class="qa1-head">{% if attempt == 1 %}1번부터 풀이{% else %}1번부터 다시 풀이{% endif %}<b class="qa1-count" aria-hidden="true"> / 40</b></div>
        <div class="qa1-progress" aria-hidden="true">
          {% for n in (1..40) %}<i style="--n:{{ n }}"></i>{% endfor %}
        </div>
        <div class="qa1-submit">
          40번 답 제출
          {% if attempt == 1 %}
          <b class="qa1-red">완료 안내가 뜨지 않음</b>
          {% else %}
          <b class="qa1-done">✓ 학습 완료 안내가 뜸</b>
          {% endif %}
        </div>
      </div>
    </div>
    {% endfor %}
  </div>
  <div class="qa1-note">이 예시에서 기획자는 완료 안내 하나를 확인하려고 같은 40문제를 두 번 풉니다.</div>
</figure>

<span id="동료들이-매번-직접-풀지-않아도-될까" aria-hidden="true"></span>

<span id="매번-첫-문제부터-다시-풀어야-할까" aria-hidden="true"></span>

## 1. 매번 첫 문제부터 다시 풀어야 할까?

이전 프로젝트에서도 버그를 고칠 때마다 같은 작업을 반복해야 문제가 생긴 화면까지 갈 수 있었습니다. 수학 학습 서비스의 QA를 앞두고 그때가 떠올랐습니다.

이번에는 18명이 QA를 나눠 맡았고, 검수용 계정의 학습 기록을 직접 바꿀 수 있는 사람은 저 한 명이었습니다. 제가 앞부분을 미리 푼 상태로 만들어 주면 원하는 문제부터 시작할 수 있었습니다. 다만 요청이 한꺼번에 몰리면 누군가는 저를 기다리게 됩니다.

<figure class="qa1 qa1-motion" id="qa1-queue" markdown="0">
  <figcaption>여러 명이 동시에 준비를 요청한다면?</figcaption>
  <div class="qa1-path qa1-purple">
    <div>
      <div class="qa1-team" aria-hidden="true">{% for n in (1..18) %}<i></i>{% endfor %}</div>
      <b>검수 담당자 18명</b>
    </div>
    <div class="qa1-requests">
      <span>40번부터 시작</span><span>12번부터 시작</span><span>25번부터 시작</span>
    </div>
    <div class="qa1-screen"><b>개발자 1명</b>학습 기록 변경</div>
  </div>
  <div class="qa1-note">요청이 몰리는 상황을 가정한 예시입니다. 한 계정을 준비하는 동안 다른 요청은 기다려야 합니다.</div>
</figure>

각자 몇 번 문제부터 시작할지 정할 수 있어도 그다음에 할 일은 남습니다. 채점이 제대로 되는지 보려면 문제마다 답을 골라 결과를 확인해야 하고, 해설 한 줄을 고쳤다면 수정한 문구가 나오는 화면을 찾아야 합니다.

<figure class="qa1" id="qa1-goals" markdown="0">
  <figcaption>같은 40문제에서 어디를 살펴봐야 할까?</figcaption>
  {% for goal in (1..3) %}
  <div class="qa1-method">
    <div class="qa1-head">
      {% if goal == 1 %}<b>채점</b>문제마다 답 선택 → 채점 결과 확인
      {% elsif goal == 2 %}<b>해설 문구</b>수정한 12번 찾기 → 해설 열기 → 문구 확인
      {% else %}<b>완료 안내</b>40번 답 제출 → 안내 확인{% endif %}
    </div>
    <div class="qa1-strip" aria-hidden="true">{% for n in (1..40) %}<i{% if goal == 1 %} class="qa1-focus"{% elsif goal == 2 and n == 12 %} class="qa1-focus"{% elsif goal == 3 and n == 40 %} class="qa1-focus"{% endif %}></i>{% endfor %}</div>
  </div>
  {% endfor %}
  <div class="qa1-note">한 칸이 한 문제입니다. 해설은 12번에서 고쳤다고 가정했습니다. 파란색은 화면에서 확인할 위치입니다.</div>
</figure>

같은 과제라도 확인하려는 내용에 따라 검수 순서가 달라졌습니다. **평소 쓰는 말로 확인할 일을 설명하면, 그때마다 검수 순서를 정하고 실행까지 해 주는 도구를 만들 수 있을까요?**

<span id="3일-동안-만든-첫-시제품" aria-hidden="true"></span>
<span id="2-3일-동안-만든-첫-시제품" aria-hidden="true"></span>

## 2. 3일 만에 만든 QA 에이전트, 어떻게 사용할까?

혼자 3일 동안 첫 시제품을 만들어 이 생각을 시험해 봤습니다. QA 에이전트에게 확인할 일을 적어 보내면 **대화 모델**이 검수 계획을 세웁니다. 요청자가 계획을 승인하면 **실행 모델**이 계획과 화면을 보고 다음 행동을 정하고, **QA 서버**가 그에 따라 브라우저를 조작합니다.

<figure class="qa1" id="qa1-roles" markdown="0">
  <figcaption>요청 한 줄이 브라우저 조작으로 이어지는 과정</figcaption>
  <div class="qa1-path">
    <span class="qa1-purple"><b>기획자</b>완료 안내 확인 요청</span>
    <span><b>대화 모델</b>검수 계획 작성</span>
    <span class="qa1-purple"><b>기획자</b>계획 확인 후 승인</span>
  </div>
  <div class="qa1-bridge">승인한 계획으로 실행 시작</div>
  <div class="qa1-exchange">
    <span><b>실행 모델</b>다음 행동 결정</span>
    <div>행동 요청 →<br>← 새 화면</div>
    <span><b>QA 서버</b>브라우저 조작과 촬영</span>
  </div>
  <div class="qa1-note">실행 모델은 QA 서버가 보낸 화면을 보고 다음에 무엇을 누를지 정합니다.</div>
</figure>

앞서 이야기한 기획자가 이 도구로 학습 완료 안내를 확인하는 과정을 살펴보겠습니다.

<figure class="qa1" markdown="0">
  <figcaption>아래 화면은 언제 촬영했을까?</figcaption>
  <div class="qa1-path">
    <span class="qa1-gray"><b>3일 만에 만든 첫 시제품</b>계획 승인 · 화면에서 풀이 · 녹화</span>
    <span><b>공개 후 촬영한 버전</b>과제 앞부분을 미리 준비하는 기능 추가</span>
  </div>
  <div class="qa1-note">촬영에는 익명화한 데이터를 사용했습니다.</div>
</figure>

**① 확인할 일을 적습니다.** 기획자가 “과제 하나를 끝까지 풀고 완료 안내가 뜨는지 확인해 줘”라고 요청을 보내면 대화 모델이 필요한 정보를 물어보고 계획을 세웁니다.

<figure class="qa1 qa1-shot qa1-home" markdown="0">
  <figcaption>완료 안내를 확인해 달라는 요청 예시</figcaption>
  <img src="/assets/images/posts/qa-home.png" alt="확인할 일을 직접 입력하거나 요청 예시를 고를 수 있는 첫 화면 · 전체 화면 보기">
  <div class="qa1-portrait">
    <img src="/assets/images/posts/qa-request.png" alt="완료 안내를 확인해 달라는 요청에 대화 모델이 사용할 계정을 묻고 회원 번호와 이름 입력란을 보여 주는 화면 · 전체 화면 보기">
  </div>
  <div class="qa1-note">요청을 보내면 대화 모델이 검수에 쓸 계정을 묻습니다.</div>
</figure>

**② 계획을 읽고 승인합니다.** 계획에 ‘과제를 완료한다’고만 적혀 있다면 과제를 끝내고도 정작 안내가 뜨는지는 놓칠 수 있습니다. 그래서 실행 전에 기획자가 검수 순서와 기대 결과를 읽고, 빠진 조건은 채팅으로 추가해 달라고 할 수 있게 했습니다. 에이전트는 기획자가 계획을 승인하면 검수를 시작합니다.

<figure class="qa1 qa1-shot qa1-portrait" markdown="0">
  <figcaption>승인 전에 빠진 조건을 발견했다면?</figcaption>
  <img src="/assets/images/posts/qa-change.png" alt="메인 화면의 완료 상태만 확인하는 계획 아래에 마지막 답을 제출한 직후 완료 안내도 확인해 달라고 입력한 화면 · 전체 화면 보기">
  <div class="qa1-note">처음 계획은 메인 화면에서 과제의 완료 상태를 확인하는 데서 끝났습니다. 입력창에 제출 직후의 안내도 확인해 달라고 적었습니다. 저장된 계획에서 마지막 단계와 기대 결과만 발췌했습니다.</div>
</figure>

<figure class="qa1 qa1-shot qa1-approval" markdown="0">
  <figcaption>승인 전에 볼 기대 결과와 계정에 미칠 영향</figcaption>
  <img src="/assets/images/posts/qa-approval.png" alt="학습 완료 안내를 확인할 순서와 기대 결과, 계정에 미칠 영향이 적힌 승인 화면 · 전체 화면 보기">
  <div class="qa1-note">완료 안내가 떠야 한다는 기대 결과와 계정의 진도·리포트·보상이 바뀔 수 있다는 알림을 확인합니다. 이 화면은 저장된 계획에서 로그인 단계 등을 생략해 재구성했습니다.</div>
</figure>

**③ 판정과 녹화를 함께 봅니다.** 결과 화면에 ‘통과’라고만 적혀 있다면, 기획자는 과제를 끝내기만 했는지 완료 안내가 뜨는 것까지 확인했는지 알기 어렵습니다. 이를 확인하려고 다시 문제를 풀어야 한다면 검수를 맡긴 의미가 없습니다.

그래서 첫 시제품부터 검수 과정을 녹화했습니다. 기획자는 녹화에서 마지막 답을 제출한 장면을 찾아 완료 안내가 떴는지 직접 볼 수 있습니다.

<figure class="qa1 qa1-shot qa1-result" markdown="0">
  <figcaption>판정과 녹화를 함께 보는 결과 화면 예시</figcaption>
  <img src="/assets/images/posts/qa-result.png" alt="통과 판정 아래에 녹화 영상과 진행 단계, 판정에 대한 의견 버튼이 있는 결과 화면 · 전체 화면 보기">
  <div class="qa1-note">이 화면에서 ‘15프레임’은 미리 준비한 문제 묶음 15개를 뜻합니다. ‘각 1초’는 묶음마다 풀이 기록에 입력한 값입니다. 실제 학습 화면은 가렸습니다.</div>
</figure>

<span id="직접-사용해-본-동료들의-반응" aria-hidden="true"></span>

<span id="실제-검수에서-어떤-점이-불편했을까" aria-hidden="true"></span>

## 3. 실제 검수에서 어떤 점이 불편했을까?

시제품을 공개하면서 실제 검수에 써 보고 불편한 점을 알려 달라고 부탁했습니다. 결과 화면에서 ‘틀려요’를 누르면 계획과 실행, 판정 중 어디가 기대와 달랐는지 남길 수 있게 했고, 시제품을 써 본 동료들과 직접 이야기도 나눴습니다.

<figure class="qa1 qa1-shot qa1-portrait" markdown="0">
  <figcaption>결과 화면에서 ‘틀려요’를 누르면</figcaption>
  <img src="/assets/images/posts/qa-feedback.png" alt="계획이 요청과 달랐거나 실행이 계획과 달랐거나 판정이 사실과 달랐을 때 이유를 고르고 의견을 적는 화면 · 전체 화면 보기">
  <div class="qa1-note">계획, 실행, 판정 중 어디가 기대와 달랐는지 고르거나 의견을 직접 적을 수 있습니다.</div>
</figure>

버그를 고친 뒤 같은 조건으로 다시 검수하고 싶다거나, 녹화에서 버그가 발생한 구간만 잘라 공유하고 싶다는 의견이 있었습니다.

여러 의견 중에서도 **에이전트에게 수십 문제를 풀게 하면 시간이 너무 오래 걸리고 검수가 도중에 멈추기도 한다**는 의견이 가장 마음에 걸렸습니다. 앞서 예로 든 기획자가 한참을 기다리고도 완료 안내를 보지 못해 결국 직접 문제를 푼다면, 처음에 제가 덜어 주고 싶었던 일이 그대로 남습니다. 그래서 이 문제부터 해결하기로 했습니다.

<span id="모든-문제를-앱에서-직접-풀어야-할까" aria-hidden="true"></span>

<span id="모든-문제를-학습-화면에서-직접-풀어야-할까" aria-hidden="true"></span>

## 4. 모든 문제를 학습 화면에서 직접 풀어야 할까?

에이전트는 문제를 풀면서 어디에 시간을 쓰고 있었을까요? 문항마다 채점 결과와 화면 전환을 확인해 달라는 요청의 실행 기록을 살펴봤습니다. 실행 모델이 답을 고르면 QA 서버가 해당 보기를 클릭하고 잠시 기다린 뒤 새 화면을 촬영했습니다. 실행 모델은 그 화면을 보고 다음 행동을 정했습니다. 다음 문제에서도 같은 과정을 거쳤습니다.

<figure class="qa1 qa1-motion" id="qa1-loop" markdown="0">
  <figcaption>한 문제를 풀 때마다 반복하는 일</figcaption>
  <div class="qa1-pair">
    <div class="qa1-stack" aria-hidden="true">
      {% for n in (1..3) %}
      <div class="qa1-screen">
        <div class="qa1-head">문제 풀이 예시 <b>{{ n }} / 40</b></div>
        <div class="qa1-sum">{{ n | plus: 2 }} + 4 = ?</div>
        <div class="qa1-choices"><span>{{ n | plus: 5 }}</span><span class="qa1-picked">{{ n | plus: 6 }}</span><span>{{ n | plus: 7 }}</span></div>
      </div>
      {% endfor %}
    </div>
    <div class="qa1-steps">
      <span><b>실행 모델</b> 답 선택</span>
      <span><b>QA 서버</b> 보기 클릭</span>
      <span><b>QA 서버</b> 화면 전환 대기</span>
      <span><b>QA 서버</b> 새 화면 촬영</span>
      <span><b>실행 모델</b> 화면 확인 후 다음 행동 결정</span>
    </div>
  </div>
</figure>

채점과 화면 전환이 검수 대상이라면 매번 화면을 봐야 합니다. 그런데 기획자가 보고 싶은 건 마지막 답을 제출한 직후의 완료 안내입니다. 앞부분은 이미 푼 상태로 준비하고 **검수할 장면에 필요한 동작만 학습 화면에서 직접 하면 대기 시간을 줄일 수 있겠다**고 생각했습니다.

그래서 수학 학습 서비스에서 풀이 기록을 저장할 때 쓰는 API로 과제 앞부분을 정답 처리하는 도구를 만들었습니다. 앞서 예로 든 40문제 중 마지막 한 문제만 따로 제출할 수 있다면, 도구가 39문제까지 처리하고 에이전트는 학습 화면에서 40번을 풉니다.

마지막 답까지 도구가 API로 제출하면 서버에 완료 기록은 남습니다. 하지만 서버가 제출 결과를 도구에 보내기 때문에 브라우저에서는 완료 안내를 띄우는 코드가 실행되지 않습니다. 그래서 마지막 답은 에이전트가 학습 화면에서 직접 제출하도록 했습니다.

<figure class="qa1 qa1-motion" id="qa1-route" markdown="0">
  <figcaption>마지막 답을 제출하면 결과가 어디로 돌아갈까?</figcaption>
  {% for route in (1..2) %}
  <div class="qa1-method">
    <div class="qa1-exchange">
      {% if route == 1 %}<span class="qa1-green"><b>준비 도구</b>API로 제출</span>
      {% else %}<span><b>브라우저</b>화면에서 제출</span>{% endif %}
      <div><span>답 제출 →</span><span>← 제출 결과</span></div>
      <span class="qa1-gray"><b>학습 서버</b>완료 기록 저장</span>
    </div>
    {% if route == 1 %}
    <div class="qa1-outcome qa1-red">도구가 응답을 받아 브라우저에서는 완료 안내를 확인할 수 없음</div>
    {% else %}
    <div class="qa1-outcome">브라우저가 응답을 받아 완료 안내가 뜨는지 확인할 수 있음</div>
    {% endif %}
  </div>
  {% endfor %}
</figure>

<figure class="qa1 qa1-motion" id="qa1-compare" markdown="0">
  <figcaption>40문제 중 학습 화면에서 풀어야 하는 문제는?</figcaption>
  {% for method in (1..3) %}
  <div class="qa1-method">
    <div class="qa1-head">
      {% if method == 1 %}<b>첫 시제품</b>40문제 모두 화면에서 풀이
      {% elsif method == 2 %}<b>전부 API로 제출한다면</b>40문제 모두 API로 처리
      {% else %}<b>개선 후</b>1~39번은 API로 준비 · 40번은 화면에서 제출{% endif %}
    </div>
    <div class="qa1-strip" aria-hidden="true">
      {% for n in (1..40) %}<i class="qa1-focus{% if method == 2 or method == 3 and n < 40 %} qa1-green{% endif %}"></i>{% endfor %}
    </div>
    {% if method == 1 %}<div class="qa1-outcome">모든 문제를 풀 때까지 기다려야 함</div>
    {% elsif method == 2 %}<div class="qa1-outcome qa1-red">완료 기록은 남지만 안내는 확인할 수 없음</div>
    {% else %}<div class="qa1-outcome">마지막 한 문제만 풀고 제출 직후의 완료 안내 확인</div>{% endif %}
  </div>
  {% endfor %}
  <div class="qa1-note">마지막 한 문제를 따로 제출할 수 있는 예시입니다. 36~40번을 한꺼번에 제출하는 과제라면 35번까지만 미리 준비합니다.</div>
</figure>

<figure class="qa1 qa1-shot qa1-chat" markdown="0">
  <figcaption>채팅으로 마지막 문제 묶음의 제출 방식을 바꾼 예시</figcaption>
  <img src="/assets/images/posts/qa-chat.png" alt="모든 답을 API로 제출하면 결과 화면을 볼 수 없다는 지적을 받고 마지막 프레임은 화면에서 풀도록 바꾼 대화 · 전체 화면 보기">
  <div class="qa1-note">전부 API로 처리하면 완료 화면을 볼 수 없다고 지적하자 대화 모델이 마지막 문제 묶음(프레임)을 학습 화면에서 직접 풀도록 계획을 바꿨습니다.</div>
</figure>

다만 API로 문제를 정답 처리하면 검수용 계정에 실제로 풀이 기록이 남습니다. 이미 풀어 놓은 문제의 답을 덮어쓸 수도 있기 때문에 기존 풀이 기록을 보호하고, 실행 전에 어떤 문제를 정답 처리할지 요청자에게 알린 뒤 승인을 받도록 했습니다.

<span id="앞부분을-미리-준비하면-얼마나-빨라질까" aria-hidden="true"></span>

## 5. 앞부분을 미리 준비하면 얼마나 빨라질까?

개발 환경에서 42문제짜리 과제를 골라 두 방식을 다섯 번씩 실행했습니다. 매번 같은 계정을 과제 시작 전 상태로 되돌리고, 마지막 문제를 푸는 방법도 양쪽에 똑같이 알려 줬습니다.

검수가 도중에 멈춘 경우에도 결과를 받기까지 얼마나 기다렸는지 알고 싶었습니다. 그래서 브라우저를 열 때부터 녹화 저장을 마칠 때까지 시간을 재고, 5분 제한에 걸리거나 오류로 끝난 실행도 포함했습니다.

<figure class="qa1" markdown="0">
  <figcaption>개발 환경에서 잰 42문제 과제의 실행 시간</figcaption>
  <div class="qa1-path">
    <span><b>측정 시작</b>브라우저 열기</span>
    <span class="qa1-gray">과제 진행과 종료<br>중단·오류 포함</span>
    <span><b>측정 끝</b>녹화 저장 완료</span>
  </div>
  <div class="qa1-head qa1-method"><b>방식별 5회 중앙값</b><span class="qa1-tag qa1-green">86.3% 감소</span></div>
  <div class="qa1-method">
    <div class="qa1-head">처음부터 학습 화면에서 풀이<b>300.23초</b></div>
    <div aria-hidden="true" style="margin-top:6px;height:12px;border-radius:3px;background:var(--accent)"></div>
  </div>
  <div class="qa1-method qa1-green">
    <div class="qa1-head">앞의 41문제를 API로 준비<b>41.22초</b></div>
    <div aria-hidden="true" style="margin-top:6px;height:12px;border-radius:3px;background:linear-gradient(to right,var(--accent) 13.7291%,#f1f3f5 13.7291%)"></div>
  </div>
  <div class="qa1-note">5분 제한으로 실행을 중단한 뒤에도 녹화를 저장하는 데 시간이 더 걸립니다.</div>
</figure>

앞의 41문제를 미리 준비하고 마지막 문제만 학습 화면에서 풀도록 하니 **전체 실행 시간의 중앙값이 300.23초에서 41.22초로 86.3% 줄었습니다.** [3편](/ai/qa-agent-tool-3/#42문제-과제에서도-5분-안에-결과를-받을-수-있었을까)에서 실험 과정을 자세히 다뤘습니다.

<span id="동료들의-qa는-실제로-편해졌을까" aria-hidden="true"></span>

<span id="검수를-마치는-데-걸리는-시간도-줄었을까" aria-hidden="true"></span>

## 6. 검수를 마치는 데 걸리는 시간도 줄었을까?

에이전트의 실행이 끝나면 결과를 검토할 일이 남습니다. 녹화를 돌려 보거나 학습 화면을 열어 직접 확인하는 시간까지 합치면 QA에 드는 시간은 얼마나 달라졌을까요?

구글 폼 설문 응답 17건을 살펴봤습니다. 설문에서는 도구를 쓰기 전과 비교해 QA 업무 전반에서 어떤 변화를 체감했는지 물었습니다. 직접 반복할 일이 줄었다는 응답은 11건이었습니다. **그중 전체 QA 시간도 줄었다는 응답은 8건, 전과 비슷하다는 응답은 3건이었습니다.**

<figure class="qa1 qa1-motion" id="qa1-flow" markdown="0">
  <figcaption>반복 작업이 줄면 시간도 줄었을까?</figcaption>
  <div class="qa1-note">점 하나가 설문 응답 한 건입니다.</div>
  <div class="qa1-people">
    <div class="qa1-head">직접 반복하는 작업량<span>전체 QA 시간</span></div>
    <div class="qa1-group">
      <b>감소 11건</b>
      <div>
        <div class="qa1-line qa1-green"><span aria-hidden="true">{% for n in (1..8) %}<i></i>{% endfor %}</span>감소 8건</div>
        <div class="qa1-line qa1-purple"><span aria-hidden="true">{% for n in (1..3) %}<i></i>{% endfor %}</span>비슷함 3건</div>
      </div>
    </div>
    <div class="qa1-group">
      <b>변화 없음 6건</b>
      <div>
        <div class="qa1-line qa1-red"><span aria-hidden="true">{% for n in (1..4) %}<i></i>{% endfor %}</span>증가 4건</div>
        <div class="qa1-line qa1-gray"><span aria-hidden="true">{% for n in (1..2) %}<i></i>{% endfor %}</span>비교 어려움 2건</div>
      </div>
    </div>
  </div>
  <div class="qa1-note">변화의 크기와 관계없이 같은 방향의 응답을 합쳤습니다.</div>
</figure>

<details class="qa1" markdown="0">
  <summary>설문 10개 항목의 응답 분포 보기</summary>
  {% capture distributions %}
  <div class="qa1-charts">
    {% include blog/qa1-chart.html title="직접 반복하는 작업량" rows="매우 감소:3,감소:8,변화 없음:6,증가:0" %}
    {% include blog/qa1-chart.html title="전체 QA 시간" rows="매우 많이 감소:2,조금 감소:6,비슷함:3,조금 증가:4,비교 어려움:2" %}
    {% include blog/qa1-chart.html title="담당 업무" rows="디자인:5,수학 연구원:4,기획 / PM:3,콘텐츠 제작:3,프론트엔드 개발:2" %}
    {% include blog/qa1-chart.html title="사용 횟수" rows="1회:3,2~3회:5,4~5회:4,6~10회:4,11회 이상:1" %}
    {% include blog/qa1-chart.html title="사용 목적 · 복수 선택 35건" rows="기능 정상 동작 확인:9,기획·정책 일치 확인:6,검수 녹화·공유:5,동일 작업 반복:5,버그 수정 확인:4,기능 체험:3,버그 재현:3" wide=true %}
    {% include blog/qa1-chart.html title="검수 준비 시간" rows="매우 감소:1,감소:5,변화 없음:6,증가:4,해당 없음:1" %}
    {% include blog/qa1-chart.html title="QA 피로도" rows="매우 감소:2,감소:6,변화 없음:5,증가:4" %}
    {% include blog/qa1-chart.html title="개발자에게 도움을 요청하는 횟수" rows="감소:5,변화 없음:7,증가:1,해당 없음:4" wide=true %}
    {% include blog/qa1-chart.html title="개발자의 도움을 기다리는 시간" rows="감소:4,변화 없음:9,해당 없음:4" wide=true %}
    {% include blog/qa1-chart.html title="검수 결과에 대한 신뢰도" rows="1점:0,2점:4,3점:7,4점:6,5점:0" wide=true %}
  </div>
  {% endcapture %}
  {{ distributions | replace: '명</b>', '건</b>' }}
  <div class="qa1-note">문항별 응답은 17건입니다. 사용 목적은 여러 개를 선택할 수 있었습니다.</div>
</details>

<span id="qa-시간이-오히려-늘어난-경우도-있었습니다" aria-hidden="true"></span>
<span id="8-qa-시간이-오히려-늘어난-경우도-있었습니다" aria-hidden="true"></span>

## 7. QA 시간이 오히려 늘어난 경우도 있었습니다

설문 응답 17건 중 4건은 도구를 사용한 뒤 오히려 QA 시간이 조금 늘었다고 답했습니다. 검수에 드는 시간을 줄이려고 만든 도구가 왜 일을 더 늘렸을까요?

한 가지 사례를 살펴보겠습니다. 목표 학습 시간을 변경한 뒤 다시 접속해도 변경한 값이 유지되는지 확인해 달라는 요청이었습니다.

에이전트는 목표 학습 시간을 변경하고 화면에 바뀐 값이 표시되는 것까지 확인했습니다. 하지만 다시 접속하는 과정은 빠져 있었습니다. 결국 검수자가 직접 다시 접속해 설정이 유지되는지 확인해야 했습니다.

이런 경우 검수자는 에이전트의 실행이 끝나기를 기다린 뒤, 요청한 내용을 어디까지 확인했는지 살펴보고, 빠진 작업을 직접 수행해야 합니다. 처음부터 직접 검수했을 때는 없었던 일이 생기는 셈입니다.

이 피드백을 바탕으로 에이전트가 검수를 마치기 전에 요청받은 조건을 빠짐없이 확인했는지 점검하는 기능과 확인하지 못한 조건을 결과 화면에 따로 표시하는 기능을 개선안에 추가했습니다.

<span id="동료들과-함께-만들어-가는-qa-도구" aria-hidden="true"></span>

<span id="검수를-마치려면-무엇이-더-필요할까" aria-hidden="true"></span>
<span id="9-검수를-마치려면-무엇이-더-필요할까" aria-hidden="true"></span>
<span id="8-검수를-마치려면-무엇이-더-필요할까" aria-hidden="true"></span>

## 8. 혼자 만든 시제품에서 함께 만드는 사내 서비스로

처음에는 동료들이 검수할 때마다 수십 문제를 반복해서 푸는 수고를 조금이라도 덜어 주고 싶었습니다.

그렇게 혼자 3일 동안 만든 시제품을 동료들이 직접 사용하기 시작했고, 그 과정에서 들려준 피드백을 바탕으로 하나씩 기능을 개선해 나갔습니다.

<figure class="qa1" id="qa1-satisfaction" markdown="0">
  <figcaption>전반적인 만족도</figcaption>
  {% capture satisfaction %}{% include blog/qa1-chart.html rows="1점:0,2점:4,3점:5,4점:6,5점:2" %}{% endcapture %}
  {{ satisfaction | replace: '명</b>', '건</b>' }}
  <div class="qa1-bracket qa1-green" aria-hidden="true"></div>
  <div class="qa1-note"><b class="qa1-tag qa1-green">3점 이상 13건</b></div>
</figure>

설문 응답 17건 중 전반적인 만족도를 5점 만점에 3점 이상으로 평가한 응답은 13건이었습니다.

전체 QA 시간이 줄었다고 답한 8건은 모두 만족도가 4점 또는 5점이었습니다. 만족도가 3점인 5건 중 3건은 전체 QA 시간이 전과 비슷하다고 답했고, 2건은 비교하기 어렵다고 답했습니다.

수학 학습 서비스의 QA를 위해 만든 이 도구를 다른 프로젝트에서도 써 보자는 제안이 나왔습니다. 지금은 여러 프로젝트에서 함께 쓸 수 있도록 **정식 사내 서비스로 발전시켜 나가고 있습니다.**

혼자 시작한 시제품이 동료들의 의견을 반영하며 함께 쓸 제품으로 발전해 가는 과정이 무척 즐겁고 뿌듯합니다.
