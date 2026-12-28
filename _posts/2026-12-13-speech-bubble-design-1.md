---
header:
  teaser: /assets/images/posts/speech-bubble-design-1.webp
  og_image_alt: "두 가지 칭찬 중 하나에 초록색 체크 표시가 붙어 있다."

title: "칭찬 순서가 서버 설계를 어떻게 바꿨을까?"
series: "학습 칭찬 기능의 설계와 성능 개선"
excerpt: "과제 다섯 개 중 세 번째를 마친 학생이 오늘의 공부 목표도 채웠습니다. 이번에 하나만 칭찬할 수 있다면, 다음 방문에는 나머지 하나도 칭찬할 수 있을까요? 기획팀과 칭찬 순서를 정하고, 서버에 무엇을 언제 기록할지 결정한 과정입니다."

categories:
  - Backend

tags:
  - Backend
  - Architecture
  - System Design
  - Database
  - Transaction

toc_label: "칭찬 기능 설계 1편"
toc: true
toc_sticky: true

permalink: /backend/speech-bubble-design-1/
date: 2026-12-13
last_modified_at: 2026-12-28

published: true
---

<link rel="stylesheet" href="/assets/css/speech-bubble-design.css">

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

## 1. 두 가지를 해냈는데 하나만 칭찬할 수 있다면?

수학 학습 서비스에서 학생이 공부를 마치고 메인 화면으로 돌아오면 캐릭터가 칭찬을 건넵니다.

예를 들어 한 학생이 과제 다섯 개 중 세 번째를 마친 뒤 조금 더 공부해서 오늘의 목표인 20분도 채웠다고 해 보겠습니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div class="bd-event">
      <div class="bd-row"><b>과제 절반 완료</b><b>3 / 5개</b></div>
      <span class="bd-tasks" aria-hidden="true"><i></i><i></i><i></i><i class="bd-empty"></i><i class="bd-empty"></i></span>
      <div class="bd-bubble">벌써 절반이나 끝냈어요!</div>
    </div>
    <div class="bd-state">
      <div class="bd-row"><b>공부 목표 달성</b><b>22분 / 목표 20분</b></div>
      <div class="bd-meter" aria-hidden="true"></div>
      <div class="bd-bubble">오늘의 공부 목표를 달성했어요!</div>
    </div>
  </div>
  <div class="bd-say"><span class="bd-mascot" aria-hidden="true"><i></i></span><b>어떤 칭찬을 먼저 건넬까요?</b></div>
  <figcaption>메인 화면에서 캐릭터가 보여 줄 수 있는 말풍선은 하나입니다.</figcaption>
</figure>

이번에 둘 중 하나를 고르면, 학생이 다시 돌아왔을 때 나머지 하나도 칭찬할 수 있을까요?

두 칭찬의 조건을 살펴보니 **어느 쪽을 먼저 칭찬하느냐에 따라 답이 달라졌습니다.**

## 2. 칭찬 조건을 사건과 상태로 나누다

- **과제 절반 완료**는 학생이 처음으로 과제의 절반을 넘겼을 때 칭찬할 수 있습니다.
- **공부 목표 달성**은 오늘 공부한 시간이 목표 시간 이상이면 칭찬할 수 있습니다.

이번에 고르지 않은 칭찬은 다음 방문으로 넘기지 않고, 학생이 돌아올 때마다 조건을 다시 확인합니다. 앞의 학생이 공부를 더 하지 않고 같은 날 다시 메인 화면을 열면 어떻게 될까요?

학생이 끝낸 과제는 여전히 다섯 개 중 세 개입니다. 하지만 과제의 절반을 **처음** 넘긴 건 지난 방문 때였으니, 그때 칭찬하지 않았다면 이제는 기회가 없습니다.

반면 오늘 공부한 시간은 22분으로, 여전히 목표인 20분을 넘습니다. 목표 달성은 하루에 한 번만 칭찬할 수 있지만, 아직 칭찬하지 않았다면 이번 방문에도 후보가 됩니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div>
      <b>공부 직후</b>
      <div class="bd-node bd-event"><b>과제 2개 → 3개</b>처음 절반을 넘겼어요.</div>
      <div class="bd-node bd-state"><b>공부 22분</b>목표 20분을 채웠어요.</div>
    </div>
    <div>
      <b>같은 날 재방문</b>
      <div class="bd-node bd-muted"><b>과제 3개 → 3개</b><span><s>과제 절반 완료</s> 기회가 지났어요.</span></div>
      <div class="bd-node bd-state"><b>공부 22분</b>목표 달성은 여전히 칭찬할 수 있어요.</div>
    </div>
  </div>
  <figcaption>공부 직후에 놓친 칭찬을 같은 날 다시 건넬 수 있을까요?</figcaption>
</figure>

서버가 두 조건을 판단할 때 필요한 정보도 다릅니다.

과제를 세 개 끝냈다는 사실만으로는 학생이 방금 절반을 넘겼는지 알 수 없습니다. 직전 방문까지 끝낸 과제가 두 개였다면 이번에 절반을 넘긴 것이고, 이미 세 개였다면 지난번에도 절반을 넘긴 상태였습니다. 저는 이렇게 지난 방문 이후에 어떤 일이 있었는지 알아야 하는 조건을 **사건(Event)**으로 분류했습니다.

반면 공부 목표를 달성했는지는 오늘 공부한 시간과 목표 시간만 비교하면 됩니다. 이렇게 현재 값만으로 판단할 수 있는 조건은 **상태(State)**로 구분했습니다.

## 3. 칭찬 순서를 바꾸면 어떨까?

기존 기획대로라면 두 성취 중 더 최근에 이룬 쪽을 칭찬해야 했습니다. 앞의 학생은 세 번째 과제를 마친 뒤에 20분을 채웠으니 목표 달성을 칭찬하게 됩니다. 그러면 과제의 절반을 넘긴 일은 더 이상 칭찬할 수 없습니다.

저는 기획팀에 과제의 절반을 넘긴 일을 먼저 칭찬하자고 제안했습니다. 목표 달성에 대한 칭찬은 조금 늦어지더라도, 학생이 같은 날 다시 돌아오면 **두 가지 성취를 모두 칭찬할 기회가 생기기 때문입니다.**

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div>
      <b>기존 기획 · 최근 성취 먼저</b>
      <small>공부 직후</small>
      <div class="bd-say"><span class="bd-mascot" aria-hidden="true"><i></i></span><span class="bd-bubble bd-state">오늘의 공부 목표를 달성했어요!</span></div>
      <small>같은 날 재방문</small>
      <div class="bd-say"><span class="bd-mascot" aria-hidden="true"><i></i></span><span class="bd-muted"><s>과제 절반 완료</s>는 기회가 지났고,<br>목표 달성은 이미 칭찬했어요.</span></div>
    </div>
    <div>
      <b>제안 · 우선순위가 같으면 사건 먼저</b>
      <small>공부 직후</small>
      <div class="bd-say"><span class="bd-mascot" aria-hidden="true"><i></i></span><span class="bd-bubble bd-event">벌써 절반이나 끝냈어요!</span></div>
      <small>같은 날 재방문</small>
      <div class="bd-say"><span class="bd-mascot" aria-hidden="true"><i></i></span><span class="bd-bubble bd-state">오늘의 공부 목표를 달성했어요!</span></div>
    </div>
  </div>
  <figcaption>과제 절반 완료를 먼저 칭찬하면 다음 방문에 목표 달성도 칭찬할 수 있습니다.</figcaption>
</figure>

기획팀과 논의한 끝에 이 사례처럼 **사건과 상태의 우선순위가 같을 때는 사건을 먼저 칭찬하기로 했습니다.**

### 칭찬 순서가 바뀌자 저장할 정보도 달라졌다

기획팀과 칭찬 순서를 정하고 나니 서버에 어떤 정보를 저장해야 할지도 달라졌습니다.

기존 기획대로 더 최근에 이룬 성취를 칭찬하려면, 과제의 절반을 넘긴 시각과 공부 목표를 달성한 시각을 비교해야 했습니다.

그런데 학생이 오늘 22분을 공부했다는 기록만으로는 목표인 20분을 언제 채웠는지 알 수 없습니다. 두 성취의 순서를 비교하려면 목표를 달성한 시각도 별도로 기록해야 했습니다.

바뀐 기획에서는 두 성취의 우선순위가 같으면 과제의 절반을 넘긴 일을 먼저 칭찬합니다. 이제 공부 목표는 달성 여부만 확인하면 되므로, **목표를 달성한 시각을 따로 기록할 필요가 없어졌습니다.**

## 4. 사건은 언제 기록해야 할까?

그렇다면 과제의 절반을 넘긴 시각도 따로 기록할 필요가 없을까요?

기획팀과 논의하면서 바꾼 건 사건과 상태의 우선순위가 같을 때의 칭찬 순서였습니다. **사건끼리 우선순위가 같을 때는 기존 기획대로 더 최근에 발생한 사건을 칭찬하기로 했습니다.**

따라서 서버는 학생이 지난 방문 이후 과제의 절반을 처음 넘겼는지, 그사이에 다른 사건도 있었다면 어느 쪽이 더 나중에 일어났는지 알아야 했습니다.

저는 먼저 학생이 메인 화면에 돌아왔을 때 기존 학습 기록만으로 이 두 가지를 알아낼 수 있을지 검토했습니다. 가능하다면 학습 결과를 저장하는 코드를 수정하지 않아도 됐기 때문입니다.

### 기존 학습 기록의 한계

기존 학습 기록에는 학생이 각 과제를 처음 통과한 시각이 남아 있었습니다. 그런데 칭찬 기능에서는 학생이 과제를 끝까지 풀었다면 통과하지 못했더라도 완료한 과제로 셉니다.

앞의 학생이 세 번째 과제를 끝까지 풀었지만 통과하지 못했다고 해 보겠습니다. 다섯 개 중 세 개를 끝냈으니 과제의 절반을 넘겼지만, 세 번째 과제에는 아직 통과한 시각이 남아 있지 않습니다. 따라서 통과 시각만으로는 학생이 언제 절반을 넘겼는지 알 수 없었습니다.

### 이전 방문과 현재의 완료율 비교

다음으로 메인 화면에 들어올 때마다 과제 완료율을 저장하고, 이전 방문의 완료율과 비교하는 방법을 검토했습니다.

이전 방문에 완료율이 40%였고 이번 방문에 60%라면, 두 방문 사이에 과제의 절반을 넘겼다는 사실은 알 수 있습니다. 하지만 그사이에 우선순위가 같은 다른 사건도 있었다면, 완료율만으로는 어느 쪽이 더 나중에 일어났는지 알 수 없습니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-row"><b>이전 방문 · 40%</b><span class="bd-arrow" aria-hidden="true"></span><b>이번 방문 · 60%</b></div>
  <div class="bd-pair bd-divider">
    <div>
      <b>과제 절반을 먼저 넘겼다면</b>
      <div class="bd-axis">
        <span class="bd-event">과제 절반 완료</span>
        <span class="bd-event">다른 사건<b>✓ 선택</b></span>
      </div>
    </div>
    <div>
      <b>과제 절반을 나중에 넘겼다면</b>
      <div class="bd-axis">
        <span class="bd-event">다른 사건</span>
        <span class="bd-event">과제 절반 완료<b>✓ 선택</b></span>
      </div>
    </div>
  </div>
  <figcaption>두 사건의 우선순위가 같을 때는 나중에 일어난 사건을 고릅니다.</figcaption>
</figure>

### 학습 결과를 저장할 때 사건을 기록하다

그래서 **사건은 학생의 행동을 처리할 때 기록하고, 상태는 메인 화면을 열 때 판단**하기로 했습니다.

이를 위해 학습 결과를 저장하는 코드도 수정했습니다. 저장 전후의 과제 상태를 비교해 학생이 해당 과제를 처음 끝냈는지 확인합니다. 이때 완료한 과제 수가 처음으로 전체의 절반을 넘으면 ‘과제 절반 완료’ 사건을 기록합니다.

사건의 종류와 기록 시각을 함께 남기면, 학생이 메인 화면으로 돌아왔을 때 지난 방문 이후의 사건들을 시간순으로 비교할 수 있습니다.

## 5. 사건 기록과 칭찬 선택을 분리한 이유

앞의 학생이 다섯 개 중 세 번째 과제를 마쳤을 때는 두 가지 사건이 동시에 발생했습니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-progress">
    <div><b>저장 전 · 2개</b><span class="bd-tasks" aria-hidden="true"><i></i><i></i><i class="bd-empty"></i><i class="bd-empty"></i><i class="bd-empty"></i></span></div>
    <div><small>세 번째 과제 완료</small><span class="bd-arrow" aria-hidden="true"></span></div>
    <div><b>저장 후 · 3개</b><span class="bd-tasks" aria-hidden="true"><i></i><i></i><i></i><i class="bd-empty"></i><i class="bd-empty"></i></span></div>
  </div>
  <div class="bd-center"><b>세 번째 과제를 마칠 때 동시에 발생한 사건</b></div>
  <svg class="bd-fork" aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M50 0V10H25V20 M50 10H75V20" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg>
  <div class="bd-branches">
    <span class="bd-node bd-event"><b>과제 하나 완료</b>해당 과제를 처음 끝냄</span>
    <span class="bd-node bd-event"><b>과제 절반 완료</b>전체의 절반을 처음 넘김</span>
  </div>
  <figcaption>한 번의 학습 결과 저장으로 사건 두 건을 같은 시각에 기록합니다.</figcaption>
</figure>

‘과제 절반 완료’는 ‘과제 하나 완료’보다 우선순위가 높습니다. 그렇다면 학습 결과를 저장할 때 ‘과제 절반 완료’만 기록해도 되지 않을까요?

이렇게 하려면 학습 결과를 저장할 때 두 사건의 우선순위를 비교해야 합니다. 학생이 메인 화면에 돌아오면 이번에는 ‘과제 절반 완료’와 ‘공부 목표 달성’ 중 무엇을 칭찬할지 다시 결정해야 합니다. 칭찬 순서가 바뀔 때마다 학습 결과를 저장하는 코드와 메인 화면에서 칭찬을 고르는 코드를 모두 살펴봐야 하는 셈입니다.

그래서 **사건을 기록하는 일과 칭찬을 선택하는 일을 분리했습니다.**

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div>
      <b>검토한 방식 · 한 사건만 기록</b>
      <small>학습 결과 저장</small>
      <div class="bd-node bd-event">과제 하나 완료 + 과제 절반 완료</div>
      <div class="bd-step"><b class="bd-tag bd-rule">우선순위 비교</b></div>
      <div class="bd-node bd-event">과제 절반 완료만 기록</div>
      <small>메인 화면 진입</small>
      <div class="bd-node"><span><span class="bd-event">사건 1건</span> + <span class="bd-state">공부 목표 달성</span></span></div>
      <div class="bd-step"><b class="bd-tag bd-rule">우선순위 비교</b></div>
      <b class="bd-event">✓ 과제 절반 완료 선택</b>
    </div>
    <div>
      <b>최종 방식 · 두 사건 모두 기록</b>
      <small>학습 결과 저장</small>
      <div class="bd-node bd-event">과제 하나 완료 + 과제 절반 완료</div>
      <div class="bd-step"></div>
      <div class="bd-node bd-event">두 사건 모두 기록</div>
      <small>메인 화면 진입</small>
      <div class="bd-node"><span><span class="bd-event">사건 2건</span> + <span class="bd-state">공부 목표 달성</span></span></div>
      <div class="bd-step"><b class="bd-tag bd-rule">우선순위 비교</b></div>
      <b class="bd-event">✓ 과제 절반 완료 선택</b>
    </div>
  </div>
  <figcaption>두 사건을 모두 기록하면 메인 화면에 들어올 때만 우선순위를 비교합니다.</figcaption>
</figure>

서버는 학습 결과를 저장한 뒤 칭찬 모듈을 호출해 발생한 사건을 기록합니다. 기록한 사건과 현재 상태를 놓고 어떤 칭찬을 고를지는 메인 화면에 들어올 때 이 모듈에서 결정합니다.

## 6. 다음 방문을 위해 서버가 기억해야 할 것들

앞의 학생이 공부를 마치고 돌아왔을 때는 과제의 절반을 넘긴 일을 칭찬했습니다. 학생이 공부를 더 하지 않고 같은 날 다시 메인 화면에 들어오면 이번에는 목표 달성을 칭찬할 차례입니다.

학생의 학습 기록은 그대로인데, 서버는 어떻게 지난번과 다른 칭찬을 고를 수 있을까요?

### 마지막으로 확인한 사건 번호

지난 방문 이후에 새로 발생한 사건만 칭찬 대상이 됩니다. 지난번에 확인한 사건은 그때 칭찬하지 않았더라도 다시 후보에 올리지 않습니다.

그렇다면 서버는 어디까지 확인했는지 어떻게 기억할까요?

사건을 기록할 때마다 이전보다 큰 번호가 붙습니다. 저는 이 번호를 활용해 학생마다 **마지막으로 확인한 사건 번호**를 저장했습니다.

별도의 예로, 서버가 1번부터 3번까지 사건 세 개를 확인하고 그중 2번을 골랐다고 해 보겠습니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div>
      <b>선택한 2번을 저장하면</b>
      <div class="bd-log">
        <span>1번<small>확인</small></span>
        <span class="bd-event">2번<small>✓ 선택</small></span><i class="bd-cut" aria-hidden="true"></i>
        <span class="bd-warn">3번<small>다시 후보</small></span>
      </div>
      <small>다음 방문에 3번을 다시 읽습니다.</small>
    </div>
    <div>
      <b>마지막으로 확인한 3번을 저장하면</b>
      <div class="bd-log">
        <span>1번<small>확인</small></span>
        <span class="bd-event">2번<small>✓ 선택</small></span>
        <span>3번<small>확인</small></span><i class="bd-cut" aria-hidden="true"></i>
      </div>
      <small>다음 방문에는 3번보다 큰 번호만 읽습니다.</small>
    </div>
  </div>
  <figcaption>점선은 이번에 저장한 번호를 나타냅니다. 다음 방문에는 점선 오른쪽부터 읽습니다.</figcaption>
</figure>

### 마지막으로 칭찬을 선택한 시각

사건은 번호를 보고 이미 확인했는지 알 수 있습니다. 반면 상태는 조건을 충족하는 동안 계속 칭찬 후보에 오릅니다.

예를 들어 한 번 공부 목표를 달성하면 그날은 공부를 더 하지 않아도 목표를 달성한 상태가 유지됩니다. 공부 시간만 확인하면 방문할 때마다 같은 칭찬을 건네게 됩니다.

그래서 하루에 한 번만 건네는 칭찬을 고를 때는 학생별로 **그 칭찬을 마지막으로 선택한 시각**을 기록했습니다. 오늘 이미 선택한 칭찬은 후보에서 제외합니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-center"><b>같은 날, 공부 시간은 계속 22분</b></div>
  <div class="bd-visits">
    <div><b>공부 직후</b><small>목표 달성 칭찬 전</small><div class="bd-node bd-event">과제 절반 완료 선택</div></div>
    <div><b>두 번째 방문</b><small>목표 달성 칭찬 전</small><div class="bd-node bd-state">공부 목표 달성 선택</div></div>
    <div><b>세 번째 방문</b><small>오늘 이미 칭찬함</small><div class="bd-node bd-muted">공부 목표 달성 제외</div></div>
  </div>
  <div class="bd-divider">
    <div class="bd-row"><span class="bd-event">과제 절반을 넘긴 시각</span><b>과제를 마칠 때 기록</b></div>
    <div class="bd-row"><span class="bd-state">공부 목표를 달성한 시각</span><span>별도 기록 안 함</span></div>
    <div class="bd-row"><span class="bd-state">칭찬을 선택한 시각</span><b>두 번째 방문 때 기록</b></div>
  </div>
  <figcaption>공부 시간이 그대로여도 오늘 이미 선택한 칭찬은 후보에서 빠집니다.</figcaption>
</figure>

### 두 기록을 하나의 트랜잭션으로 묶은 이유

이번에는 같은 학생이 과제 다섯 개 중 첫 번째만 끝내고 22분을 공부했다고 해 보겠습니다. ‘과제 하나 완료’와 ‘공부 목표 달성’만 후보라면 우선순위가 더 높은 목표 달성을 칭찬합니다.

이때 서버는 마지막으로 확인한 사건 번호와 목표 달성 칭찬을 선택한 시각을 함께 기록해야 합니다. 둘 중 하나만 저장되면 다음 방문에 어떤 일이 생길까요?

<figure class="bubble-diagram" markdown="0">
  <div class="bd-pair">
    <div>
      <b class="bd-warn">따로 저장하다 한쪽만 성공하면</b>
      <div class="bd-node"><b class="bd-event">마지막 확인 번호만 저장</b>오늘 목표 달성을 또 칭찬할 수 있음</div>
      <div class="bd-node"><b class="bd-state">칭찬 선택 시각만 저장</b>이미 확인한 과제 완료가 다시 후보에 오름</div>
    </div>
    <div>
      <b>하나의 트랜잭션으로 묶으면</b>
      <div class="bd-node"><b>두 기록 모두 저장 성공</b>확인 번호와 선택 시각을 함께 반영</div>
      <div class="bd-node"><b>하나라도 저장 실패</b>두 기록 모두 이번 선택 전 상태로 복구</div>
    </div>
  </div>
  <figcaption>사건을 확인한 기록과 칭찬을 선택한 기록 중 하나만 남는 일을 막습니다.</figcaption>
</figure>

그래서 **칭찬 후보를 조회하고 선택 결과를 저장하는 과정을 하나의 트랜잭션으로 묶었습니다.** 두 기록 중 하나라도 저장에 실패하면 이번에 변경한 내용을 모두 되돌립니다.

### 메인 진입 API를 별도로 만든 이유

기존 메인 정보 조회 API는 화면에 필요한 정보를 읽는 역할만 담당했습니다. 칭찬을 고르면 다음 방문을 위해 선택 결과도 저장해야 하므로, 이 작업은 별도의 **메인 진입 API**에서 처리하도록 했습니다.

<figure class="bubble-diagram" markdown="0">
  <div class="bd-center"><b>메인 화면</b></div>
  <svg class="bd-fork" aria-hidden="true" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M50 0V10H25V20 M50 10H75V20" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg>
  <div class="bd-branches">
    <div>
      <div class="bd-node"><b>메인 정보 조회 API</b>읽기</div>
      <div class="bd-step"></div>
      <b>화면 정보 조회</b>
    </div>
    <div>
      <div class="bd-node bd-rule"><b>메인 진입 API</b>읽기 + 쓰기</div>
      <div class="bd-step"></div>
      <b>칭찬 후보 조회</b>
      <div class="bd-step"></div>
      <b>칭찬 하나 선택</b>
      <div class="bd-step"></div>
      <div class="bd-node bd-rule"><b>선택 결과 저장</b>다음 방문에 사용</div>
    </div>
  </div>
  <figcaption>메인 화면에 들어올 때마다 칭찬을 고르고 다음 방문에 필요한 기록을 남깁니다.</figcaption>
</figure>

## 7. 설계를 마치며

처음에는 칭찬마다 조건이 다르고 여러 조건을 동시에 만족하는 경우도 있어서, 학습 결과를 저장할 때 어디까지 처리해야 할지 고민이 많았습니다. 그래서 학생이 메인 화면에 돌아오는 시점부터 거꾸로 생각해 봤습니다. 그때도 알 수 있는 정보가 무엇인지 하나씩 살펴보니, 학습 결과를 저장할 때 미리 기록해 둬야 할 것들이 보이기 시작했습니다.

그러다 문득 학생이 칭찬을 받는 입장에서도 비슷한 생각이 들었습니다. **지금 칭찬하지 않고 넘어가면 다음에도 칭찬할 기회가 있을까?**

학생이 공부를 마치고 돌아온 순간만 놓고 보면 어떤 순서로 칭찬하든 두 가지 성취 중 하나는 칭찬받을 수 있었습니다. 두 순서의 차이가 눈에 들어온 건 학생이 그날 메인 화면에 한 번 더 돌아오는 상황까지 그려 봤을 때였습니다.

이번 설계에서 가장 기억에 남는 것도 이 부분입니다. 처음에는 기획서에 적힌 칭찬 순서를 어떻게 구현할지 고민했는데, 그 과정에서 오히려 기획팀에 순서를 바꿔 보자고 제안하게 됐습니다. 그렇게 학생이 자신이 해낸 일을 하나라도 더 칭찬받을 수 있는 방법을 함께 고민하다 보니, 서버에 따로 기록해야 할 정보까지 줄일 수 있었습니다.

구현을 마치고 나니 이 기능이 학생들이 가장 자주 찾는 메인 화면에서 동작한다는 점이 마음에 걸렸습니다. 학생이 로그인한 직후에도, 공부를 마치고 돌아올 때도 메인 진입 API가 호출됩니다. 그때마다 서버는 여러 DB 테이블에서 학습 기록과 칭찬 이력을 읽고, 칭찬마다 다른 조건을 확인한 뒤 우선순위를 비교해 하나를 고르고 결과까지 저장합니다.

여러 학생이 한꺼번에 접속하면 이 작업 때문에 메인 화면을 보기까지 더 오래 기다려야 하지는 않을까요? 운영 환경에 배포하기 전에 개발 PC에서 여러 학생이 동시에 접속하는 상황을 재현해, 칭찬 기능을 추가하기 전후로 첫 화면에 필요한 응답을 모두 받기까지 걸리는 시간을 비교해 보기로 했습니다.

[2편](/backend/speech-bubble-performance-2/)에서는 칭찬 기능이 응답 시간에 어떤 영향을 미쳤는지 부하 테스트로 확인하고 성능을 개선한 과정을 소개합니다.
