export function bindShotInput(button, fire) {
  const ready = () => button.getAttribute('aria-disabled') === 'false';
  let pointerStarted = false;
  let spaceStarted = false;

  button.addEventListener('pointerdown', event => {
    pointerStarted = event.button === 0 && ready();
  });
  button.addEventListener('pointercancel', () => { pointerStarted = false; });
  button.addEventListener('click', event => {
    const activate = event.detail === 0 || pointerStarted;
    pointerStarted = false;
    if (activate && ready()) fire();
  });

  button.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.key === ' ') spaceStarted = ready();
    else if (ready()) fire();
  });
  button.addEventListener('keyup', event => {
    if (event.key !== ' ') return;
    event.preventDefault();
    const activate = spaceStarted;
    spaceStarted = false;
    if (activate && ready()) fire();
  });
  button.addEventListener('blur', () => { spaceStarted = false; });
}
