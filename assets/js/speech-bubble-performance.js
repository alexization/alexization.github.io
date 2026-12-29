(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  for (const list of document.querySelectorAll('.bp-steps')) {
    const figure = list.closest('figure');
    const elements = figure.querySelectorAll('[data-at]');
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'bp-play';
    play.textContent = '재생';
    list.after(play);
    const buttons = Array.from(list.children, (item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.textContent;
      button.onclick = () => {
        seek(stops[i]);
        pause();
      };
      item.replaceChildren(button);
      return button;
    });

    // 타임라인은 기록된 간격을 유지한 채 절반 속도로 재생한다.
    const times = figure.dataset.times;
    const stops = times ? times.split(' ').map(t => Number(t) * 2) : buttons.map((_, i) => i * 2200);
    const last = stops.at(-1);
    let elapsed = last;
    let step = -1;
    let frame;

    function seek(ms) {
      elapsed = ms;
      const at = stops.findLastIndex(t => t <= ms);
      if (times) {
        const position = reduced.matches ? stops[at] : Math.min(ms, last);
        figure.style.setProperty('--played', position / last * 100 + '%');
      }
      if (step === at) return;
      step = at;
      buttons.forEach((button, i) => {
        if (i === step) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      elements.forEach(el => el.classList.toggle('bp-later', Number(el.dataset.at) > step + 1));
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = null;
      figure.classList.remove('bp-playing');
      play.textContent = elapsed && elapsed < last ? '계속 재생' : '재생';
    }

    play.onclick = () => {
      if (frame) return pause();
      if (elapsed >= last) seek(0);
      const start = performance.now() - elapsed;
      figure.classList.add('bp-playing');
      play.textContent = '일시정지';
      function tick(now) {
        seek(Math.max(0, now - start));
        if (elapsed >= last + 1800) {
          buttons[step].removeAttribute('aria-current');
          step = -1;
          pause();
          return;
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
  }

  // 각 구간의 종료 직전 건수와 그 구간에 대여를 요청한 건의 p95(ms).
  const samples = [
    [389, 404, 4.01], [771, 878, 3.81], [1174, 1410, 4.02],
    [1267, 1515, 4.10], [1466, 1688, 4.01], [1616, 1943, 3.96],
    [1561, 1936, 4.18], [1632, 1902, 3.90], [1602, 1897, 3.96],
    [1686, 2054, 4.02], [1678, 2010, 4.04], [1638, 2043, 4.18],
    [1234, 1859, 4.04], [937, 1304, 3.80], [530, 911, 3.75]
  ];
  const queue = document.getElementById('bp-queue');
  const plots = queue.querySelector('.bp-plots');
  const metrics = [['대기 건수', 2000, '건', 'neutral'], ['대기 p95', 2500, 'ms', 'wait'], ['점유 p95', 5, 'ms', 'neutral']];
  const format = n => n.toLocaleString('ko-KR');
  plots.innerHTML = metrics.map(([name, max, unit, color], k) =>
    '<div class="bp-axis"><b>' + name + '</b><span>0–' + format(max) + unit + '</span><b></b></div>' +
    '<div class="bp-plot ' + color + '">' + samples.map(row =>
      '<i style="--h:' + row[k] / max * 100 + '%"></i>').join('') + '</div>'
  ).join('') + '<div class="bp-axis"><span>5초</span><b>60초 접속 종료</b><span>75초</span></div>';
  const charts = plots.querySelectorAll('.bp-plot');
  plots.setAttribute('aria-valuemax', samples.length);
  let selected = 5;
  function selectWindow(i) {
    selected = i;
    const label = i * 5 + '–' + (i + 1) * 5 + '초';
    const readings = [];
    charts.forEach((chart, k) => {
      const value = samples[i][k];
      const text = (k === 2 ? value.toFixed(2) : format(value)) + metrics[k][2];
      readings.push(metrics[k][0] + ' ' + text);
      chart.previousElementSibling.lastChild.textContent = text;
      chart.querySelector('.active')?.classList.remove('active');
      chart.children[i].classList.add('active');
    });
    plots.nextElementSibling.lastChild.textContent = label;
    plots.setAttribute('aria-valuenow', i + 1);
    plots.setAttribute('aria-valuetext', [label, ...readings].join(', '));
  }
  charts.forEach(chart => Array.from(chart.children).forEach((bar, i) => {
    bar.onclick = () => selectWindow(i);
  }));
  plots.onkeydown = event => {
    const last = samples.length - 1;
    const next = { ArrowLeft: selected - 1, ArrowDown: selected - 1, ArrowRight: selected + 1, ArrowUp: selected + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectWindow(Math.max(0, Math.min(last, next)));
  };
  selectWindow(selected);
  queue.hidden = false;

  // 한쪽 전송에 왕복의 절반, 각 실행에 1ms. 결과도 쿼리마다 돌아온다.
  const model = document.getElementById('bp-model');
  const rtt = model.querySelector('input');
  function updateModel() {
    const trip = rtt.valueAsNumber;
    const total = 3 * (trip + 1);
    const piped = trip + 3;
    const width = ms => ms / total * 100;
    const wire = '<i style="width:' + width(trip / 2) + '%"></i>';
    const execution = ['A','B','C'].map(letter =>
      '<b style="width:' + width(1) + '%">' + (trip <= 4 ? letter : '') + '</b>');
    const rows = [
      ['순차 전송', total, execution.map(block => wire + block + wire).join('')],
      ['파이프라이닝', piped, wire + execution.join('') + wire]
    ];
    model.querySelector('output').textContent = trip + 'ms';
    rtt.setAttribute('aria-valuetext', trip + '밀리초');
    model.querySelector('.bp-model-rows').innerHTML = rows.map(([name, duration, bars]) =>
      '<div class="bp-model-title"><b>' + name + '</b><b>' + duration + 'ms</b></div>' +
      '<div class="bp-model-bar" aria-hidden="true">' + bars + '</div>').join('');
    model.querySelector('.bp-axis').innerHTML = '<span>0</span><span>' + total / 2 + 'ms</span><span>' + total + 'ms</span>';
    model.querySelector('.bp-center').textContent = '먼저 보내서 줄어든 왕복 두 번 · ' + trip * 2 + 'ms';
  }
  updateModel();
  model.hidden = false;
  rtt.oninput = updateModel;
})();
