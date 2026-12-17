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
  };
}
