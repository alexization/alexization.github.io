(() => {
  const demo = document.getElementById('bd-demo');
  const controls = demo.querySelector('.bd-buttons');
  const buttons = controls.querySelectorAll('button');

  function showChoice(choice) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', button === choice);
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
    }
  }

  for (const button of buttons) button.onclick = () => showChoice(button);
  showChoice(buttons[0]);
  controls.hidden = false;
})();
