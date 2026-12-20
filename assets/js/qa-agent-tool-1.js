(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const figure of document.querySelectorAll('.qa1')) {
    const retry = figure.id === 'qa1-retry';
    const [top, bottom] = figure.querySelectorAll('.qa1-track');
    const [first, second] = figure.querySelectorAll('.qa1-row span');
    const firstResult = first.textContent;
    const secondResult = second.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    figure.querySelector('figcaption').append(button);

    // 재생 순서만 보여 준다. 60문제 풀이 뒤 잠시 멈추고, 앞 다섯 묶음은 네 박자에 하나씩 저장한다.
    const prepareStart = 60 + 10;
    const lastStart = prepareStart + 5 * 4;
    const end = retry ? lastStart : lastStart + 10;
    let step, visible = false, paused = false, timer;

    function reset() {
      step = 0;
      for (const track of [top, bottom]) {
        track.innerHTML = ('<span>' + '<i></i>'.repeat(10) + '</span>').repeat(6);
      }
      first.className = second.className = '';
      first.textContent = '0 / 60문제';
      second.textContent = '';
    }

    function solve(tile, index) {
      tile.children[index].className = 'qa1-answer';
      if (index === 9) tile.className = 'qa1-solved';
    }

    function advance() {
      step++;
      if (step <= 60) {
        solve(top.children[Math.floor((step - 1) / 10)], (step - 1) % 10);
        first.textContent = step + ' / 60문제';
        if (step === 60) {
          first.textContent = firstResult;
          if (retry) first.className = 'qa1-error';
        }
      } else if (retry) {
        if (step === prepareStart) second.textContent = '과제 다시 열기';
        if (step === end) bottom.firstElementChild.className = 'qa1-current';
      } else if (step > prepareStart && step <= lastStart) {
        const group = Math.floor((step - prepareStart - 1) / 4);
        bottom.children[group].className = 'qa1-saved';
        second.textContent = 'API로 ' + (group + 1) + '묶음 저장';
      } else if (step > lastStart) {
        solve(bottom.lastElementChild, step - lastStart - 1);
        second.textContent = '마지막 묶음 풀이 중';
      }
      if (step === end) {
        second.textContent = secondResult;
        second.className = 'qa1-start';
        sync();
      }
    }

    function sync() {
      clearInterval(timer);
      const done = step === end;
      button.textContent = done ? '↻' : paused ? '▶' : 'Ⅱ';
      button.title = done ? '다시 재생' : paused ? '계속 재생' : '일시정지';
      button.setAttribute('aria-label', button.title);
      if (visible && !paused && !done) timer = setInterval(advance, 70);
    }

    button.onclick = () => {
      if (step === end) reset();
      else paused = !paused;
      sync();
    };
    function finish() {
      if (!reduced.matches) return;
      paused = false;
      while (step < end) advance();
    }

    reset();
    finish();
    reduced.addEventListener('change', finish);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .4;
      sync();
    }, {threshold: .4}).observe(figure);
  }
})();
