(() => {
  const figure = document.querySelector('.qa2-popup');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.createElement('button');
  button.type = 'button';
  figure.querySelector('figcaption').append(button);

  function update(playing, paused = false) {
    figure.classList.toggle('qa2-playing', playing);
    figure.classList.toggle('qa2-paused', paused);
    button.textContent = !playing ? '↻' : paused ? '▶' : 'Ⅱ';
    button.title = !playing ? '다시 재생' : paused ? '계속 재생' : '일시정지';
    button.setAttribute('aria-label', button.title);
  }

  button.onclick = () => {
    observer.disconnect();
    const running = figure.classList.contains('qa2-playing') && !figure.classList.contains('qa2-paused');
    update(true, running);
  };
  figure.querySelector('.qa2-look').onanimationend = () => update(false);
  reduced.onchange = () => update(false);

  // 비교가 끝나면 두 결과를 그대로 두고 독자가 원할 때만 다시 재생한다.
  update(!reduced.matches, !reduced.matches);
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .5) return;
    observer.disconnect();
    if (!reduced.matches) update(true);
  }, { threshold: .5 });
  observer.observe(figure);
})();
