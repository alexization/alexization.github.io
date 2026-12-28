(() => {
  for (const token of document.querySelectorAll('.post-content pre code span')) {
    const name = token.textContent.replaceAll('"', '');
    if (['math_prepare', 'properties', 'additionalProperties'].includes(name)) token.classList.add('q3-input');
    if (['current', 'beforeLastFrame', 'preparation'].includes(name)) token.classList.add('q3-plan');
  }
})();
