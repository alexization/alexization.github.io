(() => {
  if (!window.IntersectionObserver) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  for (const figure of document.querySelectorAll('.qg[data-motion]')) {
    const steps = figure.querySelectorAll('.steps span');
    const last = steps.length - 1;
    const long = figure.dataset.motion === 'long';
    const controls = document.createElement('div');
    controls.className = 'controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', figure.querySelector('figcaption, .title').textContent + ' 재생 제어');
    const position = document.createElement('span');
    controls.append(position);
    let step = reduced.matches ? last : 0;
    let paused = reduced.matches;
    let visible = false;
    let timer;

    function button(label, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.onclick = action;
      controls.append(el);
      return el;
    }

    const prev = long && button('이전', () => show(step - 1, true));
    const play = button('재생', () => {
      if (step === last) show(0, false);
      else show(step, !paused);
    });
    play.className = 'play';
    const next = long && button('다음', () => show(step + 1, true));
    figure.querySelector('.steps').after(controls);

    function sync() {
      clearTimeout(timer);
      const running = visible && !document.hidden && !paused && step < last;
      figure.classList.toggle('paused', !running);
      play.textContent = step === last ? '다시 재생' : paused ? '재생' : '일시정지';
      if (running) timer = setTimeout(() => show(step + 1, false), long ? 4000 : 3000);
    }

    function show(index, stop) {
      step = index;
      paused = stop;
      const frame = String(step + 1);
      steps.forEach((item, i) => item.classList.toggle('show', i === step));
      for (const item of figure.querySelectorAll('[data-from]')) {
        item.classList.toggle('later', Number(item.dataset.from) > step + 1);
      }
      for (const item of figure.querySelectorAll('[data-on], [data-show], [data-pick]')) {
        const { on, show, pick } = item.dataset;
        const active = (on || show || pick).split(' ').includes(frame);
        if (on) item.classList.toggle('now', active);
        if (pick) item.classList.toggle('picked', active);
        if (show) item.classList.toggle('show', active);
      }
      position.textContent = frame + ' / ' + steps.length;
      if (long) {
        prev.disabled = step === 0;
        next.disabled = step === last;
      }
      sync();
    }

    figure.classList.add('ready');
    show(step, paused);
    reduced.addEventListener('change', () => {
      if (reduced.matches) show(last, true);
    });
    document.addEventListener('visibilitychange', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      sync();
    }, { threshold: .35 }).observe(figure);
  }
})();
