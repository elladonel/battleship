import assert from 'node:assert/strict';
import test from 'node:test';
import { bindShotInput } from '../src/shot-input.js';

function setup() {
  const button = new EventTarget();
  let ready = true;
  let shots = 0;
  const ignored = [];
  button.getAttribute = () => String(!ready);
  bindShotInput(button, () => { shots++; }, startedWhileBlocked => ignored.push(startedWhileBlocked));
  return {
    ignored,
    setReady: value => { ready = value; },
    shots: () => shots,
    send: (type, fields = {}) =>
      button.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), fields)),
  };
}

test('keyboard shots require a fresh activation on an available cell', () => {
  const { setReady, shots, send } = setup();
  assert.equal(send('keydown', { key: 'Enter', repeat: true }), false);
  assert.equal(shots(), 0);
  assert.equal(send('keydown', { key: 'Enter' }), false);
  assert.equal(shots(), 1);
  setReady(false);
  send('keydown', { key: 'Enter' });
  send('keydown', { key: ' ' });
  setReady(true);
  send('keyup', { key: ' ' });
  assert.equal(shots(), 1);
  send('keydown', { key: ' ' });
  send('blur');
  send('keyup', { key: ' ' });
  assert.equal(shots(), 1);
  send('keydown', { key: ' ' });
  send('keyup', { key: ' ' });
  assert.equal(shots(), 2);
});

test('pointer shots require a press on an available cell and fire only on click', () => {
  const { setReady, shots, send } = setup();
  setReady(false);
  send('pointerdown', { button: 0 });
  setReady(true);
  send('click', { detail: 1 });
  assert.equal(shots(), 0);
  send('pointerdown', { button: 0 });
  send('pointercancel');
  send('click', { detail: 1 });
  assert.equal(shots(), 0);
  send('pointerdown', { button: 0 });
  send('pointerup');
  assert.equal(shots(), 0);
  send('click', { detail: 1 });
  assert.equal(shots(), 1);
  send('click', { detail: 0 });
  assert.equal(shots(), 2);
});

test('an ignored click gives feedback without bypassing the shooting guards', () => {
  const { ignored, setReady, shots, send } = setup();
  setReady(false);
  send('pointerdown', { button: 0 });
  send('click', { detail: 1 });
  send('pointerdown', { button: 0 });
  setReady(true);
  send('click', { detail: 1 });
  send('pointerdown', { button: 0 });
  setReady(false);
  send('click', { detail: 1 });
  assert.deepEqual(ignored, [true, true, false]);
  assert.equal(shots(), 0);
});
