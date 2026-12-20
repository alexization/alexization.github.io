(() => {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= .35) entry.target.classList.add('qa3-playing');
      else if (!entry.target.classList.contains('qa3-paused')) entry.target.classList.remove('qa3-playing');
    }
  }, { threshold: .35 });

  for (const comparison of document.querySelectorAll('.qa3-compare')) {
    const figure = comparison.closest('figure');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Ⅱ';
    button.setAttribute('aria-label', '일시정지');
    button.onclick = () => {
      const paused = figure.classList.toggle('qa3-paused');
      button.textContent = paused ? '▶' : 'Ⅱ';
      button.setAttribute('aria-label', paused ? '계속 재생' : '일시정지');
    };
    figure.querySelector('figcaption').append(button);
    observer.observe(figure);
  }
})();
