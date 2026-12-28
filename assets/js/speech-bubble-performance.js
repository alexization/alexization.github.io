(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // 완성된 그림으로 시작한다. 실측 타임라인은 단계 간격도 기록된 시간을 따른다.
  function player(figure, captions, draw, times) {
    const stage = document.createElement('div');
    stage.className = 'bp-stage';
    stage.setAttribute('role', 'status');
    const controls = document.createElement('div');
    controls.className = 'bp-controls';
    controls.innerHTML = '<button type="button">이전</button><button type="button">재생</button><button type="button">다음</button>';
    const note = figure.querySelector('.bp-note');
    note.before(stage);
    figure.append(controls);
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', figure.querySelector('figcaption').firstChild.textContent);
    const [prev, play, next] = controls.children;
    const last = captions.length - 1;
    const stops = times || captions.map((_, i) => i * 2200);
    const speed = times && stops[last] < 3500 ? 0.5 : 1;
    let step = last;
    let elapsed = stops[last];
    let frame;

    function render() {
      prev.disabled = elapsed === 0;
      next.disabled = step === last;
      stage.innerHTML = '<b>' + (step + 1) + ' / ' + captions.length + '</b><span></span>';
      stage.lastChild.textContent = captions[step];
      draw(step);
    }

    function seek(ms) {
      elapsed = ms;
      if (times) figure.style.setProperty('--played', (ms / stops[last] * 100) + '%');
      const at = stops.findLastIndex(t => t <= ms);
      if (step !== at) {
        step = at;
        render();
      }
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = null;
      play.textContent = elapsed && step !== last ? '계속 재생' : '재생';
      figure.classList.remove('bp-playing');
      prev.disabled = elapsed === 0;
    }

    function jump(to) {
      seek(stops[to]);
      pause();
    }

    prev.onclick = () => jump(Math.max(0, step - 1));
    next.onclick = () => jump(Math.min(last, step + 1));
    play.onclick = () => {
      if (frame) return pause();
      if (step === last) seek(0);
      const start = performance.now() - elapsed / speed;
      play.textContent = '일시정지';
      figure.classList.add('bp-playing');
      function tick(now) {
        const ms = Math.max(0, now - start) * speed;
        if (ms >= stops[last]) return jump(last);
        if (!reduced.matches || ms >= stops[step + 1]) seek(ms);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
    render();
    return () => jump(last);
  }

  const pools = {
    queue: [
      [['A','B','C'], []],
      [['A','B','C','D','E'], ['F','G']],
      [['F','B','C','D','E'], ['G','H','I','J']],
      [['F','G','H','D','E'], ['I','J','K','L','M']]
    ],
    shared: [
      [['B 글','B 이미지','B 소리'], []],
      [['B 글','B 이미지','B 소리','C 글','C 이미지'], ['C 소리']],
      [['B 글','B 이미지','B 소리','C 글','C 이미지'], ['C 소리','A 메인']],
      [['B 문제','C 문제','A 메인'], []]
    ]
  };

  function drawPool(pool, step) {
    pool.hidden = false;
    const [slots, queue] = pools[pool.dataset.pool][step];
    pool.querySelector('.bp-axis span').textContent = slots.length + ' / 5 사용 중';
    pool.querySelector('.bp-slots').innerHTML = Array.from({length: 5}, (_, i) => {
      if (!slots[i]) return '<span class="neutral bp-free">빈칸</span>';
      const [student, task] = slots[i].split(' ');
      const color = !task ? 'neutral' : student === 'A' ? 'info' : 'problem';
      return '<span class="' + color + '"><b>' + student + '</b>' + (task ? '<small>' + task + '</small>' : '') + '</span>';
    }).join('');
    pool.querySelector('.bp-queueing div').innerHTML = queue.map(name => '<span>' + name + '</span>').join('') || '없음';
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
  const modelFigure = model.closest('figure');
  const modelCaptions = modelFigure.dataset.scenes.split('|');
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
  const finishModel = player(modelFigure, modelCaptions, () => {}, [0, 1800, 5400]);
  rtt.oninput = () => { finishModel(); updateModel(); };

  for (const figure of document.querySelectorAll('.bp[data-scenes]')) {
    if (figure === modelFigure) continue;
    const pool = figure.querySelector('.bp-pool');
    const elements = figure.querySelectorAll('[data-at]');
    const times = figure.dataset.times?.split(' ').map(Number);
    player(figure, figure.dataset.scenes.split('|'), step => {
      if (pool) drawPool(pool, step);
      elements.forEach(el => el.classList.toggle('bp-later', Number(el.dataset.at) > step + 1));
    }, times);
  }

  // 가로는 API 서버와 DB 사이, 세로는 사건 순서다. 선의 길이는 소요 시간이 아니다.
  const methods = document.getElementById('bp-methods');
  const options = Array.from(methods.querySelectorAll('.bp-options b'));
  const tabs = document.createElement('div');
  tabs.className = 'bp-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '조회 방식 선택');
  const view = document.createElement('div');
  view.className = 'bp-method-view';
  const scenes = [
    ['각 조회가 풀에 따로 요청합니다.', '세 커넥션을 얻으면 각자 쿼리를 보냅니다.', 'DB에서 동시에 실행할 기회가 있습니다. 가장 늦은 결과까지 기다립니다.'],
    ['세 정보를 읽도록 SQL을 하나로 합칩니다.', '커넥션 하나로 통합한 SQL을 보냅니다.', '결과가 한 번에 돌아옵니다. 결과를 처리하는 코드도 달라집니다.'],
    ['커넥션을 하나 빌립니다.', 'A를 보내고 응답을 기다립니다.', 'A의 응답이 도착해야 B를 보냅니다.', 'B의 응답이 도착해야 C를 보냅니다.', '응답을 하나씩 기다려 총 세 번 왕복합니다.'],
    ['세 조회 모두 학생 번호만 있으면 시작할 수 있습니다.', 'A의 응답을 받기 전에 B와 C도 보냅니다.', 'DB는 한 커넥션에서 A, B, C를 순서대로 실행합니다.', '결과도 차례로 돌아옵니다. 다음 쿼리를 보내려고 기다린 구간이 사라졌습니다.']
  ];
  const buttons = options.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label.textContent;
    button.onclick = () => showMethod(i);
    tabs.append(button);
    return button;
  });
  methods.replaceChildren(tabs, view);
  let finishMethod;
  function showMethod(mode) {
    finishMethod?.();
    const figure = methods.closest('figure');
    figure.querySelector('.bp-stage')?.remove();
    figure.querySelector('.bp-controls')?.remove();
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === mode));
    const parallel = mode === 0;
    const merged = mode === 1;
    const serial = mode === 2;
    const piped = mode === 3;
    const queries = merged ? ['A+B+C'] : ['A','B','C'];
    const lanes = parallel ? 3 : 1;
    const packet = (name, i, answer) => {
      const y = serial ? 2 * i + Number(answer) : piped ? i + 3 * Number(answer) : Number(answer);
      const at = serial ? i + 2 + Number(answer) : answer ? scenes[mode].length : 2;
      const color = answer ? '#845ef7' : '#228be6';
      const path = answer ? 'M98 2L2 21' : 'M2 2L98 21';
      const delay = piped ? i * 360 : serial && !answer && i > 0 ? 650 : 0;
      return '<div class="bp-arrow' + (answer ? ' bp-back' : '') + '" data-at="' + at +
        '" style="grid-row:' + (y + 1) + ';--delay:' + delay + 'ms">' +
        '<svg viewBox="0 0 100 27" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" pathLength="1" d="' +
        path + '" fill="none" stroke="' + color + '" stroke-width="2"/></svg><b class="' + (answer ? 'bp-entry' : 'info') +
        '">' + name + (answer ? ' 결과' : ' 전송') + '</b></div>';
    };
    const lane = (letters, i) => '<div><b>커넥션 ' + (i + 1) + '</b><div class="bp-axis"><span>API</span><span>DB</span></div>' +
      '<div class="bp-ladder">' + letters.map((name, j) => packet(name, j, false) + packet(name, j, true)).join('') + '</div></div>';
    view.innerHTML = '<div class="bp-packets">' + (parallel ? queries.map((name, i) => lane([name], i)).join('') : lane(queries, 0)) +
      '</div><div class="bp-order" data-at="' + (piped ? 3 : 2) + '">DB 실행　<b>' +
      (parallel ? 'A　|　B　|　C' : merged ? '통합 SQL 한 번' : 'A → B → C') + '</b>　·　커넥션 ' + lanes + '개</div>';
    finishMethod = player(figure, scenes[mode], step => {
      view.querySelectorAll('[data-at]').forEach(el => {
        el.classList.toggle('bp-later', Number(el.dataset.at) > step + 1);
        el.classList.toggle('bp-now', Boolean(step) && Number(el.dataset.at) === step + 1 && figure.classList.contains('bp-playing'));
      });
    });
  }
  showMethod(3);
})();
