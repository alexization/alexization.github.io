---
header:
  teaser: /assets/images/posts/qa-agent-tool-3.webp
  og_image: /assets/images/posts/qa-agent-tool-3.webp
  og_image_alt: "돋보기를 든 살피가 앱 화면을 보고 있다. 커서가 보라색 ‘제출’ 버튼을 누르자 그 위에 초록색 체크 표시와 ‘완료’ 안내가 뜬다."

title: "완료 화면을 보려면 QA 에이전트가 모든 문제를 직접 풀어야 할까? (3)"
series: "AI 에이전트 QA 도구"
excerpt: "앞부분은 API로 준비하고 마지막 답은 앱에서 제출했습니다. 왜 한 문제 대신 한 묶음을 남겼을까요?"

categories:
  - AI

tags:
  - AI
  - Backend
  - QA
  - AI Agent

toc_label: "QA 도구 3편 · 완료 화면까지 가는 길"
toc: true
toc_sticky: true

permalink: /ai/qa-agent-tool-3/
date: 2026-12-15
last_modified_at: 2026-12-20

published: true
---

<link rel="stylesheet" href="/assets/css/qa3-timeline.css">
<script defer src="/assets/js/qa3-figures.js"></script>

![{{ page.header.og_image_alt }}]({{ page.header.teaser }})

[1편](/ai/qa-agent-tool-1/)에서 소개한 QA 에이전트를 써 본 동료들은 긴 과제를 맡기면 시간이 너무 오래 걸리고, 도중에 실행이 멈추기도 한다고 했습니다.

## 1. 문제를 푸는 동안 어디에 시간을 썼을까?

문제를 푸는 동안 QA 서버가 언제 모델을 호출했는지 실행 로그를 분석했습니다. 화면을 한 번 누르고 바뀐 화면을 촬영하는 데만 모델을 두 번씩 호출하는 구간이 있었습니다.

첫 번째 호출에서 모델은 화면을 누르고 잠시 기다려 달라고 했고, 두 번째 호출에서는 바뀐 화면을 찍어 달라고 했습니다. 서버가 다음 호출에 사진을 담아 보내면 모델은 사진을 보고 다시 누를 곳을 골랐습니다.

문항별 채점을 확인한 테스트에서는 이 과정을 15번 반복하는 데 **전체 실행 시간 176초의 약 절반인 87초**가 걸렸습니다. 그중 모델의 응답을 기다리는 데 약 39초, 화면이 바뀌기를 기다리는 데 약 34초를 썼습니다.

<figure class="qa3" markdown="0">
  <figcaption><span>실측 · 문항별 채점 확인</span><b>전체 176초</b></figcaption>
  <details>
    <summary>
      <span class="qa3-bar">
        <span>30번째 요청 전까지<b>88초</b></span>
        <span>30~59번째 요청<b>87초</b>반복 구간 · 약 50%</span>
        <i aria-hidden="true"></i>
      </span>
      <span class="qa3-end">60번째 요청 시작부터 실행 종료까지 0.7초</span>
      <span class="qa3-count"><b>15번 반복</b> · 모델 요청 30회 · 도구 실행 45회</span>
      <span class="qa3-toggle">반복 구간 <span class="qa3-show">펼치기</span><span class="qa3-hide">접기</span></span>
    </summary>
    <div class="qa3-note">실행 시작을 0초로 두고 요청을 보낸 시각을 표시했습니다. 각 행의 소요 시간은 첫 번째 요청부터 다음 행의 첫 번째 요청 직전까지 쟀습니다. 마지막 행은 60번째 요청 직전까지입니다.</div>
    <div role="table" aria-label="모델 요청별 도구와 요청 시각">
      <div class="qa3-pair" role="row"><strong role="columnheader">click_at + wait</strong><strong role="columnheader">screenshot</strong><strong role="columnheader">소요 시간</strong></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>30번째</b> 88.1초</span><span role="cell"><b>31번째</b> 92.8초</span><span role="cell" style="--share:81.70%">5.7초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>32번째</b> 93.8초</span><span role="cell"><b>33번째</b> 98.5초</span><span role="cell" style="--share:83.09%">5.8초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>34번째</b> 99.6초</span><span role="cell"><b>35번째</b> 104.7초</span><span role="cell" style="--share:87.61%">6.1초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>36번째</b> 105.7초</span><span role="cell"><b>37번째</b> 110.4초</span><span role="cell" style="--share:79.46%">5.6초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>38번째</b> 111.3초</span><span role="cell"><b>39번째</b> 116.1초</span><span role="cell" style="--share:86.47%">6.1초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>40번째</b> 117.3초</span><span role="cell"><b>41번째</b> 122.1초</span><span role="cell" style="--share:81.91%">5.7초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>42번째</b> 123.1초</span><span role="cell"><b>43번째</b> 127.3초</span><span role="cell" style="--share:74.53%">5.2초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>44번째</b> 128.3초</span><span role="cell"><b>45번째</b> 132.5초</span><span role="cell" style="--share:74.53%">5.2초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>46번째</b> 133.5초</span><span role="cell"><b>47번째</b> 138.1초</span><span role="cell" style="--share:77.66%">5.4초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>48번째</b> 139.0초</span><span role="cell"><b>49번째</b> 143.1초</span><span role="cell" style="--share:72.99%">5.1초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>50번째</b> 144.1초</span><span role="cell"><b>51번째</b> 148.5초</span><span role="cell" style="--share:79.13%">5.5초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>52번째</b> 149.6초</span><span role="cell"><b>53번째</b> 155.2초</span><span role="cell" style="--share:94.46%">6.6초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>54번째</b> 156.2초</span><span role="cell"><b>55번째</b> 162.1초</span><span role="cell" style="--share:96.64%">6.8초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>56번째</b> 163.0초</span><span role="cell"><b>57번째</b> 168.1초</span><span role="cell" style="--share:89.10%">6.2초</span></div>
      <div class="qa3-pair" role="row"><span role="cell"><b>58번째</b> 169.2초</span><span role="cell"><b>59번째</b> 174.4초</span><span role="cell" style="--share:90.19%">6.3초</span></div>
    </div>
  </details>
</figure>

## 2. 모델 호출 한도를 늘리면 어떨까?

화면 조작과 촬영을 15번 반복하는 동안 QA 서버는 모델을 30번 호출했습니다. **테스트당 기본 호출 한도 60회의 절반**입니다.

이 테스트는 결과를 정리하는 60번째 요청에서 HTTP 400 오류로 끝났습니다. 오류가 발생한 이유는 로그만으로 확인할 수 없었습니다.

저희 수학 학습 서비스에서는 과제 하나에 평균 60문제가 나왔습니다. 화면을 누르고 촬영할 때마다 모델을 두 번씩 부르면 마지막 문제에 도달하기 전에 한도를 다 쓸 수 있었습니다.

한도를 높이면 더 많은 문제를 풀 수 있지만, 화면이 바뀔 때마다 드는 대기 시간과 모델 호출 비용은 그대로입니다. 그래서 한도는 유지하고, 어떤 화면을 꼭 봐야 하는지 따져 봤습니다.

문항별 채점을 확인하려면 첫 문제부터 화면을 봐야 합니다. 기획자가 보고 싶은 장면이 마지막 답을 제출한 직후의 완료 안내라면, **에이전트가 첫 문제부터 직접 풀어야 할까요?**

## 3. 같은 과제라도 어디까지 직접 확인해야 할까?

학습 앱은 여러 문제의 풀이 기록을 한 묶음씩 API로 보내 진도를 저장합니다. QA 서버에서 이 API를 그대로 쓰면 학습 서버에 별도 기능을 추가하지 않고도 진도를 미리 만들어 둘 수 있습니다. 이렇게 풀이 기록을 대신 보내는 도구를 만들고 ‘준비 도구’라고 불렀습니다.

준비 도구가 처리한 구간은 에이전트가 화면에서 확인할 수 없습니다. 그래서 **동료가 확인하려는 장면에 따라 준비 도구가 멈출 지점**을 정하고, 동료가 승인할 테스트 계획에 그 범위를 표시했습니다.

| 동료의 요청 | API로 준비할 범위 | 확인할 내용 |
|---|---|---|
| 다음 과제를 할 수 있게 지금 과제를 끝내 줘 | 과제 전체 | 과제 목록 API의 통과 상태 |
| 완료 안내가 뜨는지 봐 줘 | 마지막 묶음 직전까지 | 마지막 답 제출 직후의 화면 |
| 매 문제의 채점 결과를 봐 줘 | 없음 | 첫 문제부터 매번 뜨는 채점 표시 |

두 번째 요청에서 기획자가 보고 싶은 건 마지막 답을 낸 직후입니다. 그렇다면 마지막 한 문제만 남겨도 되지 않을까요?

## 4. 마지막 한 문제 대신 한 묶음을 남긴 이유

화면에는 문제가 하나씩 나오지만, 앱이 풀이 기록을 저장하는 시점은 한 묶음을 다 풀었을 때입니다. 열 문제씩 여섯 묶음으로 구성한 모의 과제를 예로 들어 보겠습니다.

<figure class="qa3" markdown="0">
  <figcaption>마지막 묶음은 어디서부터 이어 풀 수 있을까?</figcaption>
  <div class="qa3-context">모의 과제 · 앞 5묶음은 저장했고, 마지막 묶음은 51~60번입니다.</div>
  <div class="qa3-compare">
    <div>
      <b>한 문제만 남기려면</b>
      <div class="qa3-label">51~59번 풀이 기록이 필요</div>
      <div class="qa3-tiles qa3-nine" aria-hidden="true">{% for n in (51..60) %}<span style="--i:{{ forloop.index0 }}">{{ n }}</span>{% endfor %}</div>
      <div class="qa3-next">학습창 다시 열기</div>
      <div class="qa3-tiles" aria-hidden="true">{% for n in (51..60) %}<span>{{ n }}</span>{% endfor %}</div>
      <strong>일부 유형은 60번부터 이어 풀 수 없음</strong>
    </div>
    <div>
      <b>한 묶음을 남기면</b>
      <div class="qa3-label">50번까지 API로 저장</div>
      <div class="qa3-tiles" aria-hidden="true">{% for n in (51..60) %}<span>{{ n }}</span>{% endfor %}</div>
      <div class="qa3-next">학습창 다시 열기</div>
      <div class="qa3-tiles qa3-ten" aria-hidden="true">{% for n in (51..60) %}<span style="--i:{{ forloop.index0 }}">{{ n }}</span>{% endfor %}</div>
      <strong>앱에서 51~60번을 풀고 제출</strong>
    </div>
  </div>
  <div class="qa3-note">마지막 묶음까지 API로 제출하면 준비 도구가 완료 응답을 받습니다. 앱이 직접 제출해야 완료 안내가 뜨는지 볼 수 있습니다.</div>
</figure>

과제 목록에 ‘완료’라고 표시돼도 마지막 답을 낸 직후 안내가 뜨지 않는 버그는 남아 있을 수 있습니다. 그 순간을 확인하려면 앱이 직접 마지막 묶음을 제출하고 완료 응답을 받아야 합니다.

준비 도구가 59번째 문제까지 풀고 앱에서 60번째 문제를 열려면, 앱이 마지막 묶음에서 이미 푼 아홉 문제의 기록을 이어받아야 합니다. 그런데 일부 문제 유형에서는 학습창을 다시 열면 묶음 중간의 풀이 상태가 유지되지 않았습니다.

다섯 번째 묶음까지 저장하면 학습 서버에서 여섯 번째 묶음을 풀 차례인지 확인할 수 있습니다. 그때부터 에이전트가 브라우저에서 열 문제를 풀면 앱이 평소처럼 마지막 묶음을 제출합니다. 그래서 **앱이 한 번에 저장하는 단위에 맞춰 마지막 묶음 전체를 남겼습니다.**

## 5. 기존 진도를 지키면서 한 묶음씩 저장하기

준비 도구는 테스트 계정의 진도를 실제로 바꿉니다. 이미 풀던 과제에 정답을 덮어쓰면 다음 테스트의 시작 조건까지 달라집니다. 그래서 동료가 ‘진행 중인 과제 하나’를 승인했는데 두 개가 조회되면 저장 전에 멈췄습니다. 과제가 정해지면 이미 통과한 묶음은 건너뛰고, 남은 묶음에 풀던 기록이 하나라도 있으면 중단했습니다.

한 묶음에 몇 문제를 저장할지도 확인해야 했습니다. 과거 풀이 기록을 대조해 보니 설정은 열 문제인데 실제로는 한두 문제만 저장된 사례가 있었습니다. 설정만으로 몇 개의 답을 보내야 할지 알 수 없는 유형은 앱에서 직접 풀도록 했습니다.

준비 도구는 한 묶음의 답을 모두 정답으로 표시한 모의 풀이 기록을 보냅니다. 저장할 때마다 진도를 다시 읽어 방금 보낸 묶음을 통과했는지, 다음에 풀 묶음이 예상한 순서와 맞는지 확인한 뒤에만 다음 기록을 보냅니다.

모델이 준비 도구를 한 번 호출하면 도구는 묶음마다 학습 API를 호출합니다. 여섯 묶음짜리 모의 과제로 세 가지 계획을 실행해 저장 요청 횟수를 확인했습니다.

| 테스트 목적 | 준비 도구의 저장 요청 |
|---|---:|
| 과제 완료 | 6회 |
| 마지막 답 제출 후 완료 안내 확인 | 5회 |
| 문항별 채점 확인 | 0회 |

**저장 요청을 보낸 뒤 응답이 끊기면 어떻게 할까요?**

학습 서버가 이미 저장을 마쳤다면 재시도하는 순간 같은 답을 두 번 제출하게 됩니다. 그래서 제출 직전에 과제와 묶음을 `pending`에 기록하고, 저장 결과를 확인한 뒤에만 지웠습니다. 응답이 끊기면 과제 목록을 다시 조회해도 해당 묶음의 저장 여부까지는 알 수 없어, 결과가 불분명한 묶음을 보고하고 멈췄습니다.

준비 도구의 재호출만 막으면 모델이 브라우저에서 같은 답을 다시 제출할 수 있습니다. 그래서 QA 서버는 **도구 재호출과 브라우저 클릭을 모두 차단**하고, 이 실행은 부분 완료로만 끝낼 수 있게 했습니다.

<figure class="qa3" markdown="0">
  <figcaption>저장은 됐는데 응답이 끊긴다면?</figcaption>
  <div class="qa3-context">학습 서버가 저장을 마쳐도 QA 서버는 그 결과를 모를 수 있습니다.</div>
  <div class="qa3-compare">
    <div>
      <b>바로 재시도한다면 · 가정</b>
      <div class="qa3-actors"><span>QA 서버</span><span>학습 서버</span></div>
      <div class="qa3-send">저장 요청</div>
      <div class="qa3-lost">응답 유실</div>
      <div class="qa3-send qa3-retry">같은 답 재제출</div>
      <strong>중복 제출 위험</strong>
    </div>
    <div>
      <b>재제출 차단 · 실제 구현</b>
      <div class="qa3-actors"><span>QA 서버</span><span>학습 서버</span></div>
      <div class="qa3-send">pending 기록 후 저장 요청</div>
      <div class="qa3-lost">응답 유실</div>
      <div class="qa3-stop">도구 재호출과 클릭 차단</div>
      <strong>pending 유지 · 부분 완료</strong>
    </div>
  </div>
  <div class="qa3-note">같은 실행에서는 준비 도구로도, 브라우저에서도 같은 답을 다시 제출할 수 없습니다.</div>
</figure>

첫 저장 응답을 끊은 모의 테스트에서 모델이 준비 도구를 다시 요청했지만 서버가 거부했습니다. 저장 요청은 한 번만 나갔고 결과는 부분 완료였습니다. 이 조치는 한 번의 실행 안에서만 재제출을 막습니다. 서로 다른 두 실행이 동시에 같은 과제를 바꾸는 경우는 별개입니다.

## 6. 사용자가 승인한 범위를 AI가 바꾸지 못하게 하려면?

과제를 끝내 달라는 요청에도 대화 모델이 첫 문제부터 화면에서 풀겠다고 제안한 적이 있어, 테스트 계획을 세우는 지침에 준비 도구를 언제 쓸지 명시했습니다.

그런데 개발 테스트에서 사용자가 과제를 다 풀었을 때의 결과 화면을 보여 달라고 하자 대화 모델은 과제 전체를 API로 처리하고 **메인 화면에 과제가 완료로 표시되는지** 확인하겠다고 제안했습니다.

사용자는 그렇게 하면 정작 결과 화면을 볼 수 없다고 짚었습니다. 대화 모델은 마지막 묶음을 앱에서 풀고 **답을 제출한 직후 뜨는 안내**를 촬영하도록 계획을 고쳤습니다. 이 계획으로 진행한 테스트가 아래 그림의 실행 A입니다.

<figure class="qa3" markdown="0">
  <figcaption>실행 A · 승인한 범위는 누가 지킬까?</figcaption>
  <div class="qa3-flow">
    <div><b>사용자</b><span>과제 전체를 미리 끝내면 완료 안내를 놓친다고 지적</span></div>
    <div><b>대화 모델</b><span>준비 범위 수정 <small>complete → beforeLastFrame</small></span></div>
    <div><b>사용자</b><span>마지막 묶음 앞에서 멈추도록 승인</span></div>
    <div><b>QA 서버</b><span>과제 선택 조건과 종료 지점을 보관하고 이 실행에 준비 도구 제공</span></div>
    <div><b>실행 모델</b><span><small>math_prepare({})</small> 한 번 호출</span></div>
    <div><b>QA 서버</b><span>범위 변경과 재호출을 막고, 승인한 앞 묶음을 하나씩 저장한 뒤 진도 확인</span></div>
    <div><b>실행 모델</b><span>브라우저에서 마지막 묶음 풀이</span></div>
    <div><b>학습 앱</b><span>마지막 묶음을 제출하고 완료 응답 수신</span></div>
    <div><b>실행 모델</b><span>화면에서 완료 안내 확인</span></div>
  </div>
  <div class="qa3-note">실행 모델은 호출 시점만 정합니다. 사용자가 승인한 범위는 QA 서버가 도구에 전달합니다.</div>
</figure>

이제 브라우저를 조작하는 실행 모델이 이 계획을 따를 차례입니다. 그런데 도구를 호출할 때 모델이 멈출 지점을 다시 입력한다면 마지막 묶음까지 API로 처리해 버릴 수 있습니다. 그래서 **실행 모델은 호출할 시점만 정하고, QA 서버가 사용자의 승인 범위를 도구에 직접 전달하도록 했습니다.**

서버는 이전 계획의 승인을 막고, 사용자가 수정안을 승인하면 준비 범위를 `run.preparation`에 저장했습니다. 이 범위가 있을 때만 준비 도구를 실행 모델에 제공했습니다. 아래는 시제품에서 `math_prepare({})`처럼 빈 객체만 받도록 한 코드입니다.

```ts
input_schema: {
  type: 'object',
  properties: {},
  additionalProperties: false
},
async run(context, input) {
  if (
    used || context.result ||
    Object.keys(input).length
  ) return {
    text:
      '재호출 또는 범위 변경 불가. '
      + report(),
    isError: true
  };
  used = true;
  // 진도 조회와 저장 생략
}
```

도구의 입력 형식을 빈 객체로 선언하고, 서버에서도 속성이 하나라도 들어오면 거부했습니다. 첫 조회 전에 `used`를 켜 두면 도중에 오류가 나도 같은 실행에서 도구를 다시 시작할 수 없습니다.

**화면을 찍었다면 모델이 그 화면을 봤다고 할 수 있을까요?**

계획대로 앱이 마지막 답을 제출해도 QA 서버가 너무 일찍 통과를 인정하는 경우가 있었습니다. 모의 테스트에서 모델이 화면 촬영과 테스트 종료를 한꺼번에 요청하며 통과를 제안하자 서버는 그대로 받아들였습니다. 1장에서 살펴봤듯이 사진은 다음 모델 호출에 전달됩니다. 촬영과 동시에 테스트를 끝내면 사진은 남아도 모델은 그 사진을 볼 기회가 없습니다.

그래서 앱이 통과 응답을 받은 뒤 화면을 새로 읽거나 촬영하고, **그 결과를 모델에 전달한 다음에야** 서버가 통과를 인정하도록 바꿨습니다.

<figure class="qa3" markdown="0">
  <figcaption>촬영한 화면은 언제 모델에 전달될까?</figcaption>
  <div class="qa3-context">앱이 통과 응답을 받은 직후의 화면을 촬영하는 예시입니다.</div>
  <div class="qa3-compare">
    <div>
      <b>변경 전 · 촬영과 동시에 종료</b>
      <div class="qa3-actors"><span>실행 모델</span><span>QA 서버</span></div>
      <div class="qa3-send">촬영과 종료를 함께 요청</div>
      <div class="qa3-photo qa3-missed">사진 저장 후 종료</div>
      <div class="qa3-stop">다음 호출 없음</div>
      <strong>사진을 전달하기 전에 통과</strong>
    </div>
    <div>
      <b>변경 후 · 전달한 뒤 판정</b>
      <div class="qa3-actors"><span>실행 모델</span><span>QA 서버</span></div>
      <div class="qa3-send">촬영 요청</div>
      <div class="qa3-photo">다음 호출 · 사진 전달</div>
      <div class="qa3-send qa3-verdict">모델이 통과 요청</div>
      <strong>사진을 전달한 뒤 통과 판정 가능</strong>
    </div>
  </div>
  <div class="qa3-note">같은 모의 테스트 14건 중 화면 확인 근거가 부족한데도 통과한 사례 <b class="qa3-counts">6건 → 0건</b></div>
</figure>

같은 모의 테스트 14건에 변경 전후의 기준을 각각 적용했습니다. 화면 확인 근거가 부족한데도 통과한 사례는 **6건에서 0건으로 줄었습니다.** 이 6건은 모두 부분 완료로 바뀌었고, 나머지 8건의 판정은 그대로였습니다. 이 검사로 모델이 화면을 받아 봤는지는 확인할 수 있지만, 안내 문구를 정확히 읽었는지까지는 알 수 없습니다.

## 7. 마지막 답을 제출한 직후의 화면이 녹화에 남았을까?

앞에서 설명한 통과 기준을 바꾸기 전, 개발 환경에서 완료 안내를 확인하는 테스트를 두 번 진행했습니다. **두 번 모두 기본 호출 한도 60회 안에 끝났고, 녹화에서 마지막 답을 제출한 직후 완료 안내가 뜨는 장면을 확인했습니다.**

모델은 두 테스트에서 각각 준비 도구를 한 번만 호출했습니다. 도구가 앞 15묶음을 저장하고 확인하는 데는 두 번 모두 2초가 채 걸리지 않았습니다.

| 실행 기록 | A | B |
|---|---:|---:|
| 준비 도구 호출 | 1회 | 1회 |
| 미리 준비한 범위 | 앞 15묶음 | 앞 15묶음 |
| 도구 실행 시간 | 1.8초 | 1.9초 |
| 전체 실행 시간 | 106초 | 83초 |
| 실행 모델 요청 | 29회 | 19회 |

A는 사용자가 계획을 바로잡은 실행입니다. 전체 실행 시간에는 로그인부터 마지막 묶음 풀이와 녹화 마무리까지 포함됩니다. B에는 로그인 중에 사용자가 학습 유형을 고르는 데 걸린 약 25초도 포함됩니다.

1장에서는 문항마다 채점 결과와 화면 전환을 확인했고, 여기서는 마지막 답을 제출한 뒤의 완료 안내를 확인했습니다. 검증 목적과 시작 조건이 달라 실행 시간이 얼마나 줄었는지는 알 수 없습니다. 동료가 실제 업무에서 기다린 시간과 중단 빈도가 어떻게 달라졌는지도 측정하지 못했습니다.

문항별 채점을 확인할 때는 첫 문제부터, 완료 안내를 확인할 때는 마지막 묶음부터 에이전트가 화면을 보며 풀도록 했습니다. **동료가 확인할 첫 장면을 기준으로 어디까지 미리 풀어도 되는지 정했습니다.**
