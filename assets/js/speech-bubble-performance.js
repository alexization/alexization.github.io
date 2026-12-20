(() => {
  const results = document.querySelector('#bp-results .bp-plots');
  if (!results) return;
  // 초당 48접속, 메인 진입 생략 · 순차 전송 · 개선 후. 각 행은 실행 순서별 p95(ms).
  const trials = [
    ['연결 한 번을 얻기까지', 3, [[1.06178, 1.03657, 1.05234], [2.96601, 2.63515, 2.22432], [1.23958, 1.15418, 1.18315]]],
    ['메인 정보 조회 응답까지', 18, [[8.90315, 8.82775, 8.923], [16.0001, 14.34395, 12.66085], [9.39375, 9.00175, 9.15125]]]
  ];
  const labels = ['호출 생략', '개선 전', '개선 후'];
  results.innerHTML = trials.map(([title, max, series]) => {
    const rows = series.map((values, j) => {
      const median = [...values].sort((a, b) => a - b)[1];
      const dots = values.map((n, i) => `<i style="left:${100*n/max}%;top:${3+i*10}px" title="${i+1}회 ${n.toFixed(2)}ms"></i>`);
      return `<div class="bp-result">${labels[j]}<div class="bp-dots" style="--median:${100*median/max}%" role="img" aria-label="세 번의 p95 ${values.map(n=>n.toFixed(2)).join(', ')}ms">${dots.join('')}</div><b>${median.toFixed(2)}ms</b></div>`;
    });
    return `<div class="bp-title">${title} · p95</div>${rows.join('')}<div class="bp-scale"><span>0</span><span>${max/2}</span><span>${max}ms</span></div>`;
  }).join('');

  const lanes = document.querySelector('#bp-pipe .bp-lanes');
  const modes = [
    ['순차 전송',1,1,'한 연결에서 앞선 응답을 받고 다음 쿼리를 보냅니다.'],
    ['병렬 조회',4,0,'각 연결에서 쿼리를 동시에 실행합니다.'],
    ['파이프라이닝',1,.25,'미리 보내고 한 연결에서 차례로 실행합니다.']
  ];
  lanes.innerHTML = modes.map(([name,count,gap,note])=>{
    const rows = [0,1,2,3].map(i=>
      `<div class="bp-row"><b>Q${i+1}</b><div class="bp-track"><i style="left:${gap*i*25}%"></i></div></div>`);
    return `<section style="--end:${(1+3*gap)/4}"><div class="bp-title"><strong>${name}</strong><span>연결 ${count}개 · 점유 합계 ${count*(1+3*gap)}ms</span></div>
      <div class="bp-explain">${note}</div><div class="bp-flow">${rows.join('')}
      <div class="bp-finish">${1+3*gap}ms</div></div></section>`;
  }).join('');

  const pool = document.querySelector('#bp-connections');
  const counts = pool.querySelectorAll('.bp-counts b');
  const status = pool.querySelector('.bp-wait');
  const elapsed = document.querySelector('#bp-pipe .bp-time');
  const finishes = lanes.querySelectorAll('.bp-finish');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const players = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) players.get(entry.target)(entry.intersectionRatio >= .2);
  }, {threshold: 0.2});

  document.querySelectorAll('.bp[data-duration]').forEach(figure => {
    const duration = Number(figure.dataset.duration) * 1000;
    const button = document.createElement('button');
    button.type = 'button';
    if (duration > 1000) figure.querySelector('figcaption').append(button);
    let visible = false, paused = false, frame, last;
    let progress = motion.matches ? 1 : 0;

    function render(p) {
      progress = p;
      figure.style.setProperty('--p', p);
      if (figure === pool) {
        const stage = p < .2 ? 1 : p < .5 ? 2 : p < .72 ? 3 : 4;
        if (Number(pool.dataset.stage) === stage) return;
        pool.dataset.stage = stage;
        status.textContent = ['A~E · 말풍선 선택 중', '메인 정보 조회 대기', '3번 반납', '3번 커넥션 · C → F'][stage-1];
        counts[0].textContent = stage === 3 ? '4 / 5' : '5 / 5';
        counts[1].textContent = stage === 2 || stage === 3 ? '1건' : '0건';
      } else if (figure.id === 'bp-pipe') {
        elapsed.textContent = (4*p).toFixed(2) + 'ms';
        modes.forEach(([, , gap], i) => {
          finishes[i].classList.toggle('bp-done', 4*p >= 1 + 3*gap);
        });
      }
    }

    function tick(now) {
      render(Math.min(1, progress + (now - (last ?? now))/duration));
      last = now;
      if (progress < 1) frame = requestAnimationFrame(tick);
      else sync();
    }

    function sync() {
      cancelAnimationFrame(frame);
      last = null;
      const state = progress === 1 ? 'replay' : paused ? 'play' : 'pause';
      button.dataset.action = state;
      button.title = {replay:'다시 재생', play:'계속 재생', pause:'일시정지'}[state];
      button.setAttribute('aria-label', button.title);
      if (visible && state === 'pause') frame = requestAnimationFrame(tick);
    }

    button.onclick = () => {
      if (progress === 1) {
        render(0);
        paused = false;
      } else paused = !paused;
      sync();
    };
    motion.addEventListener('change', () => {
      if (motion.matches && progress < 1) {
        render(1);
        sync();
      }
    });
    render(progress);
    sync();
    players.set(figure, onScreen => {
      visible = onScreen;
      sync();
    });
    observer.observe(figure);
  });
})();
