(() => {
  const demo = document.getElementById('bd-demo');
  const picks = demo.querySelectorAll('[data-pick]');
  const message = demo.querySelector('output');
  const next = demo.querySelector('[data-next]');
  const note = demo.querySelector('[data-note]');

  function showVisit(pick, revisit) {
    const halfFirst = pick.dataset.pick === 'half';
    for (const button of picks) button.setAttribute('aria-pressed', button === pick);
    demo.querySelector('[data-visit]').textContent = revisit ? '두 번째 방문' : '첫 번째 방문';
    next.hidden = revisit;
    demo.querySelector('.bd-speech').classList.toggle('bd-empty', revisit && !halfFirst);
    next.disabled = false;
    message.textContent = revisit
      ? (halfFirst ? '오늘 공부 목표를 달성했어요!' : '이번에는 두 칭찬 모두 할 수 없어요.')
      : pick.dataset.message;
    note.textContent = revisit
      ? (halfFirst
        ? '오늘 20분을 채웠고 목표 달성은 아직 칭찬하지 않았어요.'
        : '목표 달성은 오늘 이미 칭찬했어요. 절반 완료는 두 번째 과제를 끝내고 처음 돌아왔을 때만 칭찬할 수 있어요.')
      : '같은 날, 더 공부하지 않고 다시 들어오면 어떻게 될까요?';
  }

  for (const pick of picks) pick.onclick = () => showVisit(pick, false);
  next.onclick = () => {
    showVisit(demo.querySelector('[aria-pressed="true"]'), true);
    message.focus({ preventScroll: true });
  };
  demo.querySelector('[data-actions]').hidden = false;
  demo.querySelector('[data-fallback]').hidden = true;

  const progress = document.getElementById('bd-history');
  const slider = progress.querySelector('input');
  function compare() {
    const before = Number(slider.value);
    const included = before < 2;
    slider.setAttribute('aria-valuetext', before + '개 완료, ' + before * 25 + '%');
    progress.querySelector('[data-before]').textContent = before * 25 + '%';
    progress.querySelector('output').textContent = included
      ? '지금 칭찬할 수 있어요. 두 번째 과제를 마친 뒤 첫 방문이에요.'
      : '기회가 지났어요. 두 번째 과제를 마치고 이미 방문했어요.';
    progress.querySelectorAll('i').forEach((step, index) => {
      step.className = index < before ? 'bd-old' : index < 3 ? 'bd-done' : '';
    });
  }
  slider.oninput = compare;
  compare();
  progress.hidden = false;
})();
