export function bindShotInput(button, fire, onIgnored) {
  const ready = () => button.getAttribute('aria-disabled') === 'false';
  let pointerPress;
  let spaceStarted = false;

  button.addEventListener('pointerdown', event => {
    pointerPress = event.button === 0 ? (ready() ? 'ready' : 'blocked') : undefined;
  });
  button.addEventListener('pointercancel', () => { pointerPress = undefined; });
  button.addEventListener('click', event => {
    const press = event.detail === 0 ? undefined : pointerPress;
    pointerPress = undefined;
    if (event.detail !== 0 && !press) return;
    if (press === 'blocked' || !ready()) onIgnored(press === 'blocked');
    else fire();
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
