(() => {
  const monitor = document.querySelector('#bp-monitor');
  if (!monitor) return;
  // 목표 접속/초, 측정 시나리오의 최종 완료 수 ÷ 60, 전체 HTTP p95(ms)
  const loads = [[16, 16.0, 17.0], [16, 16.0, 17.4], [16, 16.02, 17.2], [32, 32.0, 13.7], [32, 32.0, 13.7], [32, 32.02, 13.7], [40, 40.02, 12.7], [40, 40.02, 12.8], [40, 40.02, 12.8], [44, 44.0, 12.5], [44, 44.0, 12.6], [44, 44.02, 12.4], [46, 45.1, 314.4], [48, 46.55, 406.6], [48, 48.02, 12.7], [64, 54.28, 1268.9], [96, 52.68, 2604.5], [96, 54.27, 2562.6], [96, 54.97, 2556.0]];
  // 1초별 앱·DB CPU(100=한 코어), 앱 점유, DB 실행, 풀 대기 평균, 해당 초에 끝난 HTTP 요청 p95(ms)
  const samples = [[[29.2, 43.8, 4.4, 0.4, 0.8, 12.8],
    [42.0, 40.1, 4.4, 0.4, 0.9, 12.3],
    [40.9, 38.7, 4.4, 0.3, 0.5, 12.7],
    [42.1, 38.2, 4.7, 0.0, 1.3, 12.1],
    [43.9, 36.6, 4.1, 0.3, 0.4, 12.4],
    [43.1, 41.2, 4.4, 0.6, 0.8, 12.6],
    [42.9, 39.1, 4.4, 0.3, 0.7, 12.2],
    [41.1, 37.1, 4.5, 0.3, 0.1, 12.3],
    [33.0, 40.9, 4.4, 0.4, 0.8, 12.0],
    [39.9, 45.8, 5.0, 0.3, 1.7, 13.3],
    [37.1, 40.6, 4.8, 0.7, 1.8, 12.9],
    [37.0, 39.1, 4.8, 0.3, 1.3, 12.6],
    [39.0, 42.6, 5.0, 0.2, 2.4, 13.2],
    [39.9, 40.4, 4.7, 0.2, 1.5, 12.5],
    [40.9, 37.2, 4.6, 0.3, 0.7, 12.1],
    [41.2, 37.6, 4.6, 0.2, 0.6, 12.0],
    [37.9, 37.0, 4.3, 0.3, 0.5, 12.3],
    [42.2, 44.9, 4.7, 0.3, 1.4, 12.8],
    [38.9, 42.3, 4.8, 0.2, 2.0, 13.0],
    [41.0, 43.1, 4.0, 0.4, 0.4, 12.1],
    [46.0, 39.1, 4.8, 0.3, 0.9, 12.8],
    [39.1, 38.8, 4.5, 0.2, 0.5, 11.8],
    [40.9, 37.4, 4.0, 0.5, 0.9, 11.9],
    [43.1, 44.5, 4.6, 0.4, 1.6, 12.5],
    [32.8, 39.1, 4.2, 0.5, 0.7, 12.2],
    [42.1, 45.6, 4.6, 0.1, 0.5, 12.8],
    [40.0, 44.3, 4.5, 0.4, 0.6, 12.7],
    [42.9, 40.6, 4.5, 0.2, 0.5, 12.4],
    [38.1, 46.3, 5.0, 0.5, 2.0, 14.1],
    [40.9, 44.1, 4.5, 0.2, 0.3, 12.1],
    [40.9, 40.6, 4.4, 0.4, 0.7, 11.9],
    [39.1, 41.7, 4.7, 0.4, 1.0, 12.3],
    [34.9, 43.9, 5.0, 0.5, 2.0, 13.6],
    [44.0, 39.3, 4.4, 0.4, 0.7, 12.6],
    [37.1, 52.2, 5.0, 0.5, 4.8, 18.8],
    [38.9, 47.0, 4.6, 0.5, 3.2, 17.3],
    [40.1, 48.2, 4.6, 0.5, 2.3, 13.1],
    [43.8, 39.1, 4.1, 0.1, 1.1, 12.0],
    [41.1, 44.6, 4.1, 0.1, 1.8, 13.4],
    [44.1, 44.7, 4.5, 0.9, 0.6, 13.2],
    [35.8, 43.2, 4.5, 0.5, 1.8, 13.4],
    [42.2, 42.1, 3.6, 0.2, 0.7, 12.1],
    [40.7, 37.5, 4.6, 0.1, 1.1, 13.0],
    [42.3, 42.8, 4.4, 0.4, 0.7, 12.2],
    [38.9, 44.5, 4.8, 0.3, 1.1, 12.5],
    [40.0, 38.3, 4.2, 0.3, 0.7, 12.3],
    [38.9, 41.5, 4.0, 0.3, 0.4, 12.1],
    [42.0, 42.0, 4.2, 0.6, 0.7, 12.2],
    [36.0, 41.8, 4.8, 0.0, 0.5, 12.2],
    [38.1, 45.6, 4.3, 0.3, 0.4, 12.3],
    [40.0, 40.3, 4.8, 0.6, 0.5, 12.4],
    [38.9, 41.3, 4.6, 0.4, 0.9, 13.1],
    [40.2, 37.7, 4.4, 0.3, 0.2, 11.8],
    [37.8, 38.5, 4.5, 0.4, 0.4, 12.2],
    [39.1, 43.5, 4.0, 0.4, 0.8, 12.1],
    [41.0, 37.1, 4.4, 0.7, 0.8, 12.1],
    [35.0, 39.9, 3.8, 0.2, 0.2, 12.4],
    [39.9, 46.7, 4.6, 0.4, 1.5, 13.1],
    [38.1, 38.9, 4.3, 0.2, 0.8, 11.7],
    [43.0, 37.9, 4.3, 0.3, 0.3, 12.1]],
    [[42.0, 51.7, 5.0, 0.0, 114.5, 296.9],
    [41.1, 57.6, 5.0, 0.4, 131.3, 324.7],
    [45.0, 52.5, 5.0, 0.4, 128.0, 329.8],
    [42.1, 55.2, 5.0, 0.6, 118.3, 304.2],
    [43.9, 46.3, 5.0, 0.7, 116.4, 289.7],
    [43.1, 46.2, 5.0, 0.5, 110.5, 267.5],
    [44.0, 47.0, 5.0, 0.4, 113.2, 270.4],
    [39.0, 53.8, 5.0, 0.8, 118.4, 294.7],
    [43.0, 50.6, 5.0, 0.3, 124.3, 292.3],
    [42.8, 48.3, 5.0, 0.8, 116.8, 299.6],
    [43.2, 49.5, 5.0, 0.6, 118.6, 282.9],
    [42.0, 54.2, 5.0, 0.4, 127.9, 313.4],
    [46.0, 49.2, 5.0, 0.4, 133.9, 313.9],
    [43.0, 54.8, 5.0, 0.5, 131.7, 330.4],
    [43.1, 48.6, 5.0, 0.2, 132.6, 322.6],
    [41.9, 51.6, 5.0, 0.4, 131.6, 320.4],
    [47.0, 39.4, 5.0, 0.3, 135.2, 323.6],
    [40.9, 53.7, 5.0, 0.5, 139.8, 341.6],
    [43.1, 49.1, 5.0, 0.2, 141.8, 345.0],
    [42.0, 54.5, 5.0, 0.4, 145.8, 344.8],
    [42.0, 50.7, 5.0, 0.3, 147.4, 361.9],
    [42.1, 38.7, 5.0, 0.7, 149.2, 391.5],
    [46.0, 42.8, 5.0, 0.3, 146.1, 354.2],
    [39.0, 54.2, 5.0, 0.2, 142.6, 353.9],
    [42.9, 47.3, 5.0, 0.2, 148.1, 352.0],
    [43.0, 46.9, 5.0, 0.4, 142.8, 349.0],
    [43.0, 47.8, 5.0, 0.5, 148.5, 347.4],
    [42.0, 55.7, 5.0, 0.3, 153.7, 378.3],
    [38.9, 56.7, 5.0, 0.2, 154.6, 386.3],
    [43.0, 54.6, 5.0, 0.7, 163.1, 379.2],
    [42.1, 53.4, 5.0, 0.4, 168.6, 401.1],
    [41.9, 51.6, 5.0, 0.4, 172.1, 419.5],
    [42.1, 51.5, 5.0, 0.9, 170.4, 414.8],
    [43.1, 46.7, 5.0, 0.6, 160.2, 403.7],
    [42.0, 51.4, 5.0, 0.2, 166.6, 391.6],
    [42.1, 51.5, 5.0, 0.1, 175.1, 409.4],
    [39.8, 50.2, 5.0, 0.2, 180.1, 483.2],
    [34.1, 55.8, 5.0, 0.4, 174.6, 455.9],
    [43.1, 46.3, 5.0, 0.9, 173.7, 417.5],
    [41.0, 46.1, 5.0, 0.4, 181.6, 421.5],
    [45.0, 43.9, 5.0, 0.5, 180.8, 420.5],
    [43.0, 45.8, 5.0, 0.5, 182.8, 418.3],
    [46.9, 43.4, 5.0, 0.3, 172.9, 403.3],
    [39.0, 50.8, 5.0, 0.5, 170.2, 421.4],
    [45.0, 47.0, 5.0, 0.5, 178.0, 425.6],
    [44.9, 53.5, 5.0, 0.0, 182.5, 436.8],
    [42.2, 48.3, 5.0, 0.4, 191.9, 446.8],
    [42.0, 50.3, 5.0, 0.4, 197.7, 467.3],
    [45.0, 50.9, 5.0, 0.7, 198.4, 473.8],
    [42.0, 47.9, 5.0, 0.5, 196.6, 475.2],
    [40.0, 52.3, 5.0, 0.3, 194.7, 469.8],
    [45.0, 45.8, 5.0, 0.5, 196.8, 478.8],
    [44.2, 36.4, 5.0, 0.8, 196.0, 495.7],
    [42.9, 50.1, 5.0, 0.5, 203.5, 467.9],
    [43.0, 48.2, 5.0, 0.2, 207.5, 486.6],
    [41.9, 50.4, 5.0, 0.7, 213.5, 489.9],
    [41.1, 50.7, 5.0, 0.5, 216.2, 493.6],
    [31.0, 53.1, 5.0, 0.3, 215.1, 458.3],
    [34.0, 48.3, 5.0, 0.5, 211.2, 444.6],
    [35.0, 48.8, 5.0, 0.3, 199.4, 433.8]]];

  const scatter = document.querySelector('#bp-load .bp-plots');
  const panels = monitor.querySelector('.bp-plots');
  const slider = monitor.querySelector('input');
  const buttons = monitor.querySelectorAll('button');
  let run = 1;
  const blue = '#1676cf', green = '#00876b', purple = '#7952d1', orange = '#cc5318';

  function plot(width, height, ticks, times, draw) {
    const x = n => 39 + n * (width - 55);
    const y = n => 8 + (1 - n) * height;
    const label = (a,b,s,anchor) => `<text x="${a}" y="${b}" text-anchor="${anchor}">${s}</text>`;
    const grid = ticks.map(([n, value]) =>
      `<path class="bp-grid" d="M39 ${y(n)}H${x(1)}"/>` + label(33, y(n) + 4, value, 'end'));
    const bottom = times.map(([n, value]) => label(x(n), y(0) + 18, value, 'middle'));
    return `<svg aria-hidden="true" width="100%" height="${height + (times.length ? 33 : 16)}">
      <rect x="39" y="8" width="${width-55}" height="${height}" fill="#f7f9fc" stroke="#d5dfe9"/>
      ${grid.join('')}${bottom.join('')}${draw(x,y)}</svg>`;
  }

  function drawLoads(width) {
    const marks = [0,16,32,48,64,80,96].map(n => [n/96,n]);
    scatter.innerHTML = ['최종 완료 건수 ÷ 60초', '전체 HTTP p95 (ms) · 세로축 10배 간격'].map((title, j) => {
      const ticks = j ? [10,100,1000,10000] : [0,20,40,60];
      const scale = n => j ? (Math.log10(n)-1)/3 : n/60;
      const color = j ? purple : blue;
      return `<div class="bp-title">${title}<span class="bp-tag">${j ? '목표 100ms 미만' : '목표 부하 48건/초'}</span></div>` +
        plot(width, 142, ticks.map(n => [scale(n), n]), marks, (x,y) => {
          const guide = j ? `<path d="M39 ${y(scale(100))}H${x(1)}" stroke="${orange}" stroke-dasharray="4 4"/>` : '';
          const dots = loads.map(([rate, count, p95]) =>
            `<circle cx="${x(rate/96)}" cy="${y(scale(j ? p95 : count))}" r="4" stroke="white" fill="${rate === 48 ? orange : color}"><title>초당 ${rate}접속 · ${j ? p95+'ms' : count+'건/초'}</title></circle>`);
          const labels = j ? [12.7,406.6].map(n =>
            `<text x="${x(.5)+8}" y="${y(scale(n))-5}" class="bp-callout">${n}ms</text>`).join('') :
            `<text x="${x(.5)-8}" y="${y(.8)-10}" text-anchor="end" class="bp-callout">48접속</text>`;
          return guide + `<path d="M${x(.5)} 8v142" stroke="${orange}" stroke-dasharray="3 4"/>` + dots.join('') + labels;
        });
    }).join('');
  }

  const metrics = [
    ['HTTP 응답 시간', 600, [[5,'p95',purple,'ms']]],
    ['CPU 사용량', 100, [[0,'앱',blue,'%'],[1,'DB',green,'%']]],
    ['커넥션 수', 5, [[2,'앱 점유',blue,'개'],[3,'DB 실행',green,'개']]],
    ['커넥션 대기', 240, [[4,'대기',orange,'건']]]
  ];
  function drawMonitor(width) {
    const times = [0,15,30,45,60].map(t => [t/60,t+'초']);
    panels.innerHTML = metrics.map(([title,max,lines],j) => {
      const legend = lines.map(([,name,color]) =>
        `<span style="color:${color}">${name} <b></b></span>`).join('');
      return `<div class="bp-title"><strong>${title}</strong><div>${legend}</div></div>` +
        plot(width,84,[0,.5,1].map(n=>[n,n*max]),j===3 ? times : [],(x,y)=>{
          const curves = lines.map(([key,,color],k) => {
            const path = samples[run].map((r,i) => x((i+.5)/60)+','+y(r[key]/max)).join(' ');
            return `<polygon fill="${color}" opacity=".08" points="${x(.5/60)},92 ${path} ${x(59.5/60)},92"/>
              <polyline stroke="${color}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-dasharray="${k?'5 3':'none'}" points="${path}"/>`;
          });
          const markers = lines.map(([,,color])=>`<circle r="4" fill="${color}" stroke="white" stroke-width="1.5"/>`);
          const target = j===0 ? `<path d="M39 ${y(1/6)}H${x(1)}" stroke="${orange}" stroke-dasharray="3 4"/><text x="44" y="${y(1/6)-5}" class="bp-callout">100ms</text>` : '';
          return curves.join('')+target+`<g><path d="M0 8v84" stroke="#677b93" stroke-dasharray="3 3"/>${markers.join('')}</g>`;
        });
    }).join('');
    readTime();
  }

  function readTime() {
    const i = slider.valueAsNumber;
    const interval = `${i}~${i+1}초`;
    monitor.querySelector('label b').textContent = interval;
    panels.querySelector('strong').textContent = interval + ' HTTP 응답 시간';
    const left = 39 + (i+.5)/60 * (panels.clientWidth-55);
    const titles = panels.querySelectorAll('.bp-title');
    panels.querySelectorAll('svg g').forEach((g,j) => {
      g.setAttribute('transform',`translate(${left})`);
      const [,max,lines] = metrics[j];
      const values = titles[j].querySelectorAll('b');
      lines.forEach(([key,,,unit],k)=>{
        const n = samples[run][i][key];
        values[k].textContent = n + unit;
        g.children[k+1].setAttribute('cy',92-84*n/max);
      });
    });
    slider.setAttribute('aria-valuetext',[interval,...Array.from(titles,el=>el.innerText)].join(', '));
  }

  buttons.forEach((button,j)=>button.onclick=()=>{
    run = j;
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===run));
    drawMonitor(panels.clientWidth);
  });
  slider.oninput = readTime;
  panels.onpointerdown = panels.onpointermove = e=>{
    if (!e.target.closest('svg') || (e.type==='pointermove' && e.pointerType!=='mouse')) return;
    const offset = e.clientX - panels.getBoundingClientRect().left - 39;
    slider.value = Math.floor(60 * offset / (panels.clientWidth - 55));
    readTime();
  };
  monitor.querySelectorAll('[hidden]').forEach(el=>el.hidden=false);
  let lastWidth;
  new ResizeObserver(()=>{
    if (panels.clientWidth===lastWidth || panels.clientWidth<60) return;
    lastWidth = panels.clientWidth;
    drawLoads(scatter.clientWidth);
    drawMonitor(lastWidth);
  }).observe(panels);

  const results = document.querySelector('#bp-results .bp-plots');
  const trials = [
    [16,[20.0655,19.948,20.0266],[13.5215,13.012,14.1794]],
    [32,[16.2034,16.5698,16.6053],[10.181,10.4554,10.675]]
  ];
  results.innerHTML = trials.map(([rate,before,after])=>{
    const means = [before,after].map(v=>v.reduce((a,b)=>a+b)/v.length);
    const rows = [before,after].map((values,j)=>{
      const dots = values.map((n,i)=>`<i style="left:${100*n/22}%;top:${4+i*10}px" title="${n.toFixed(1)}ms"></i>`);
      return `<div class="bp-result ${j?'bp-db':''}">${j?'개선 후':'개선 전'}<div class="bp-dots" style="--mean:${100*means[j]/22}%" role="img" aria-label="${values.map(n=>n.toFixed(1)).join(', ')}ms">${dots.join('')}</div><b>${means[j].toFixed(1)}ms</b></div>`;
    });
    return `<div class="bp-title">초당 ${rate}접속 <span class="bp-tag">${(means[0]-means[1]).toFixed(1)}ms 단축 · ${(100*(1-means[1]/means[0])).toFixed(1)}%</span></div>${rows.join('')}<div class="bp-scale"><span>0</span><span>11</span><span>22ms</span></div>`;
  }).join('');

  const lanes = document.querySelector('#bp-pipe .bp-lanes');
  const play = document.querySelector('#bp-pipe button');
  const modes = [
    ['순차 전송',1,1,'응답을 받고 다음 쿼리를 보냅니다.'],
    ['병렬 조회',4,0,'각 연결에서 쿼리를 동시에 실행합니다.'],
    ['파이프라이닝',1,.25,'미리 보내고 한 연결에서 차례로 실행합니다.']
  ];
  lanes.innerHTML = modes.map(([name,count,gap,note],j)=>{
    const rows = [0,1,2,3].map(i=>
      `<div class="bp-row"><b>Q${i+1}</b><div class="bp-track"><i style="left:${gap*i*25}%"></i></div></div>`);
    return `<section><div class="bp-title"><strong>${name}</strong><span class="bp-tag">연결 ${count}개 · 점유 합계 ${count*(1+3*gap)}ms</span></div>
      <div class="bp-explain">${note}</div><div class="bp-flow">${rows.join('')}<div class="bp-finish" style="left:${25+75*gap}%"></div></div></section>`;
  }).join('')+'<div class="bp-axis"><span>시작</span><span>시간 →</span></div>';
  play.hidden = false;
  function toggle() {
    const playing = lanes.classList.toggle('bp-playing');
    play.textContent = playing ? '재생 중지' : '세 방식 함께 재생';
  }
  play.onclick = toggle;
  lanes.onanimationend = () => { if (lanes.classList.contains('bp-playing')) toggle(); };
})();
