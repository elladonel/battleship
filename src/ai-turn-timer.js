export function createAiTurnTimer() {
  let timer;
  function cancel() {
    clearTimeout(timer);
    timer = undefined;
  }
  return {
    cancel,
    schedule(callback) {
      cancel();
      timer = setTimeout(() => {
        timer = undefined;
        callback();
      }, 500);
    },
  };
}
