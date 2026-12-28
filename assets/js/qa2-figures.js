(() => {
  if (!window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function setupOverview(figure, notes) {
    const controls = figure.querySelector('.qa2-controls');
    const [prev, play, next] = controls.querySelectorAll('button');
    const wires = Object.fromEntries([...figure.querySelectorAll('[data-wire]')].map(el => [el.dataset.wire, el]));
    const routes = [...notes].map(note => note.dataset.route.split(' '));
    const actions = { ...wires, approve: wires.ask, brief: wires.report, verdict: wires.action };
    const packet = document.createElement('strong');
    const moveMs = 2400;
    figure.style.setProperty('--move-time', moveMs + 'ms');
    let step = 0, move = 0, playing = false, visible = false, timer;

    function show(index) {
      step = index;
      move = 0;
      notes.forEach((note, i) => note.classList.toggle('qa2-current', i === step));
      figure.dataset.frame = step + 1;
      figure.style.setProperty('--progress', (step + 1) / notes.length);
      prev.disabled = !step;
      next.disabled = step === notes.length - 1;
      render();
    }

    function render() {
      clearTimeout(timer);
      const route = routes[step];
      const current = route[move];
      const { request, operation, result } = notes[step].dataset;
      const messages = {
        ask: '검수 요청', chat: '대화록 전달', proposal: '계획 제안', plan: '계획 카드',
        approve: '계획 승인', brief: '승인한 계획', action: request, down: '도구 호출',
        operate: operation, result, up: '결과 기록', report: result,
        verdict: '통과 · 요약', deliver: '결과 · 영상',
      };
      const active = actions[current];
      wires.report.classList.toggle('qa2-reply', current !== 'brief');
      wires.action.classList.toggle('qa2-reply', current === 'verdict');
      for (const wire of Object.values(wires)) wire.classList.toggle('qa2-live', wire === active);
      if (!messages[current]) {
        packet.remove();
      } else if (packet.parentNode !== active || packet.textContent !== messages[current]) {
        packet.textContent = messages[current];
        active.append(packet);
        // 이전·다음 버튼으로 같은 화살표를 다시 쓸 때도 출발점부터 보여 준다.
        active.getAnimations({ subtree: true }).forEach(animation => { animation.currentTime = 0; });
      }
      figure.classList.toggle('qa2-paused', !playing || !visible);
      const label = playing ? '일시정지' : current ? '재생' : '다시 재생';
      if (play.textContent !== label) play.textContent = label;
      if (!playing || !visible) return;

      // 한 번에 한 화살표만 움직이고, 짧은 경로도 설명을 읽을 시간을 둔다.
      const elapsed = active.getAnimations({ subtree: true })[0]?.currentTime || 0;
      const delay = (route.length === 1 ? 2 * moveMs : moveMs) - elapsed;
      timer = setTimeout(() => {
        if (++move < route.length) {
          render();
        } else if (step + 1 < notes.length) {
          show(step + 1);
        } else {
          playing = false;
          render();
        }
      }, delay);
    }

    prev.onclick = () => { playing = false; show(step - 1); };
    next.onclick = () => { playing = false; show(step + 1); };
    play.onclick = () => {
      playing = !playing;
      if (move === routes[step].length) show(0);
      else render();
    };
    reduced.addEventListener('change', () => {
      if (reduced.matches) { playing = false; render(); }
    });
    controls.hidden = false;
    show(0);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      render();
    }, { threshold: .35 }).observe(figure);
  }

  for (const figure of document.querySelectorAll('.qa2-motion')) {
    const notes = figure.querySelectorAll('.qa2-notes > span');
    if (figure.classList.contains('qa2-overview')) {
      setupOverview(figure, notes);
      continue;
    }
    const rows = figure.querySelectorAll('.qa2-history > [data-step], .qa2-grades > [data-step]');
    const button = document.createElement('button');
    button.type = 'button';
    figure.querySelector('figcaption').append(button);
    let step = reduced.matches ? notes.length : 1;
    let visible = false, paused = false, timer;

    function render() {
      clearTimeout(timer);
      figure.dataset.frame = step;
      figure.style.setProperty('--progress', step / notes.length);
      figure.classList.toggle('qa2-paused', paused || !visible);
      rows.forEach(row => row.classList.toggle('qa2-later', Number(row.dataset.step) > step));
      notes.forEach((note, i) => note.classList.toggle('qa2-current', i + 1 === step));
      const done = step === notes.length;
      button.textContent = done ? '↻' : paused ? '▶' : 'Ⅱ';
      button.title = done ? '다시 재생' : paused ? '계속 재생' : '일시정지';
      button.setAttribute('aria-label', button.title);
      if (visible && !paused && !done) {
        timer = setTimeout(() => {
          step++;
          render();
        }, step === 2 ? 7000 : 4500);
      }
    }

    button.onclick = () => {
      if (step === notes.length) {
        step = 1;
        paused = false;
      } else {
        paused = !paused;
      }
      render();
    };
    reduced.addEventListener('change', () => {
      if (reduced.matches) {
        step = notes.length;
        render();
      }
    });
    render();
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      render();
    }, { threshold: .35 }).observe(figure);
  }
})();
