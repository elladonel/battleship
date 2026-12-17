export function createPlacementPreview() {
  const cells = { pointer: null, keyboard: null };
  let latest = 'keyboard';

  return {
    get cell() {
      return cells[latest] ?? cells[latest === 'keyboard' ? 'pointer' : 'keyboard'];
    },
    update(source, cell) {
      cells[source] = cell;
      if (cell !== null) latest = source;
    },
    activate({ detail, pointerType }, cell) {
      if (pointerType === 'touch') {
        cells.pointer = null;
        cells.keyboard = null;
      } else {
        latest = detail ? 'pointer' : 'keyboard';
        if (latest === 'pointer') cells.keyboard = null;
        cells[latest] = cell;
      }
    },
  };
}
