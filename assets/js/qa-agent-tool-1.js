(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  for (const figure of document.querySelectorAll('.qa1-motion')) {
    const find = selector => figure.querySelector(selector);
    const all = selector => figure.querySelectorAll(selector);
    const button = document.createElement('button');
    button.type = 'button';
    const caption = find('figcaption');
    const title = caption.textContent;
    caption.append(button);
    let visible = false, paused = false, done = false;
    let animations = [];

    function motion(el, frames, delay, duration, fill = 'backwards') {
      const animation = el.animate(frames, { delay, duration, fill, easing: 'ease-in-out' });
      animation.pause();
      animations.push(animation);
    }
    function reveal(el, delay) {
      motion(el, { opacity: [0, 1], transform: ['translateY(5px)', 'none'] }, delay, 360);
    }

    function prepare() {
      switch (figure.id) {
        case 'qa1-queue':
          all('.qa1-requests span').forEach((request, i) => {
            motion(request, { opacity: [0, 1], transform: ['translateY(-12px)', 'none'] }, 400 + i * 650, 450);
          });
          break;
        case 'qa1-retry':
          reveal(find('.qa1-bridge'), 4150);
          all('.qa1-screen').forEach((screen, i) => {
            const start = i * 5600;
            if (i) reveal(screen.parentElement, start);
            motion(screen, { '--qa1-solved': ['1', '40'] }, start + 450, 3000);
            reveal(screen.querySelector('.qa1-submit'), start + 3600);
          });
          break;
        case 'qa1-loop':
          all('.qa1-screen').forEach((screen, i) => {
            const start = i * 4000;
            if (i) reveal(screen, start);
            motion(screen.querySelector('.qa1-picked'), { background: ['white', '#1864ab'], color: ['#343a40', 'white'] }, start + 800, 400);
            all('.qa1-steps span').forEach((step, n) => {
              motion(step, [
                { backgroundColor: '#1864ab', color: 'white' },
                { backgroundColor: '#1864ab', color: 'white' }
              ], start + n * 800, 800, 'none');
            });
          });
          break;
        case 'qa1-route':
          all('.qa1-method').forEach((row, i) => {
            const start = i * 3000;
            const [submit, response] = row.querySelectorAll('.qa1-exchange div span');
            motion(submit, { opacity: [0, 1], transform: ['translateX(-16px)', 'none'] }, start + 200, 700);
            motion(response, { opacity: [0, 1], transform: ['translateX(16px)', 'none'] }, start + 1100, 700);
            reveal(row.querySelector('.qa1-outcome'), start + 1900);
          });
          break;
        case 'qa1-compare':
          all('.qa1-method').forEach((row, i) => {
            const start = i * 2100;
            row.querySelectorAll('.qa1-strip i').forEach((cell, n) => {
              motion(cell, { opacity: [0, 1] }, start + n * 30, 180);
            });
            reveal(row.querySelector('.qa1-outcome'), start + 1450);
          });
          break;
        case 'qa1-flow': {
          reveal(find('.qa1-head span'), 1600);
          all('.qa1-group').forEach(group => {
            const rows = group.querySelectorAll('.qa1-line');
            const first = rows[0].querySelector('span');
            const next = first.getBoundingClientRect().width + parseFloat(getComputedStyle(first).columnGap);
            const half = (rows[1].offsetTop - rows[0].offsetTop) / 2;

            rows.forEach((row, i) => {
              const style = getComputedStyle(row);
              motion(row, {
                color: ['transparent', style.color],
                backgroundColor: ['transparent', style.backgroundColor]
              }, 2700, 550);

              // 두 줄의 점을 한 줄로 모았다가 위아래로 벌린 뒤 왼쪽을 맞춘다.
              const x = i ? next : 0;
              const y = i ? -half : half;
              row.querySelectorAll('i').forEach(dot => {
                motion(dot, [
                  { transform: `translate(${x}px, ${y}px)`, backgroundColor: '#228be6' },
                  { transform: `translateX(${x}px)`, offset: .45 },
                  { transform: 'none' }
                ], 1900, 1350);
              });
            });
          });
          break;
        }
      }
    }

    function sync() {
      button.textContent = done ? '↻' : paused ? '▶' : 'Ⅱ';
      button.title = done ? '다시 재생' : paused ? '계속 재생' : '일시정지';
      button.setAttribute('aria-label', title + ' · ' + button.title);
      for (const animation of animations) {
        if (animation.playState === 'finished') continue;
        if (visible && !paused) animation.play();
        else animation.pause();
      }
    }

    function start() {
      done = paused = false;
      prepare();
      const current = animations;
      Promise.all(current.map(a => a.finished)).then(() => {
        if (current !== animations) return;
        done = true;
        sync();
      }).catch(error => {
        if (error.name !== 'AbortError') throw error;
      });
      sync();
    }

    button.onclick = () => {
      if (done) {
        animations = [];
        start();
      } else {
        paused = !paused;
        sync();
      }
    };
    function stop() {
      if (!reduced.matches) return;
      for (const animation of animations) animation.cancel();
      animations = [];
      done = true;
      sync();
    }
    reduced.addEventListener('change', stop);
    stop();
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
      if (visible && !animations.length && !done) start();
      else sync();
    }, {threshold: .35}).observe(figure);
  }
})();
