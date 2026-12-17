export const SIZE = 10;
export const CELLS = Array.from({ length: SIZE ** 2 }, (_, index) => index);
export const FLEET = [
  { name: 'Carrier', length: 5 },
  { name: 'Battleship', length: 4 },
  { name: 'Cruiser', length: 3 },
  { name: 'Submarine', length: 3 },
  { name: 'Destroyer', length: 2 },
];

export function createBoard() {
  return { ships: new Map(), shots: new Set() };
}

export function isCell(cell) {
  return Number.isInteger(cell) && cell >= 0 && cell < CELLS.length;
}

export function coordinate(cell) {
  return `${String.fromCharCode(65 + cell % SIZE)}${Math.floor(cell / SIZE) + 1}`;
}

export function shipAt(board, cell) {
  return [...board.ships.values()].find(ship => ship.cells.includes(cell));
}

export function placement(board, name, start, vertical = false) {
  const ship = FLEET.find(ship => ship.name === name);
  if (!ship || !isCell(start)) return { cells: [], valid: false };

  const row = Math.floor(start / SIZE);
  const col = start % SIZE;
  const available = SIZE - (vertical ? row : col);
  const cells = Array.from({ length: Math.min(ship.length, available) },
    (_, offset) => start + offset * (vertical ? SIZE : 1));
  return {
    cells,
    valid: cells.length === ship.length && !board.ships.has(name)
      && cells.every(cell => !shipAt(board, cell)),
  };
}

export function placeShip(board, name, start, vertical = false) {
  const { cells, valid } = placement(board, name, start, vertical);
  if (!valid) return false;
  board.ships.set(name, { name, cells, sunk: false });
  return true;
}

export function randomItem(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function randomBoard(random = Math.random) {
  const board = createBoard();
  for (const { name } of FLEET) {
    const candidates = CELLS.flatMap(cell => [false, true]
      .filter(vertical => placement(board, name, cell, vertical).valid)
      .map(vertical => ({ cell, vertical })));
    const { cell, vertical } = randomItem(candidates, random);
    placeShip(board, name, cell, vertical);
  }
  return board;
}

export function fire(board, cell) {
  if (!isCell(cell) || board.shots.has(cell)) return null;
  board.shots.add(cell);
  const ship = shipAt(board, cell);
  if (!ship) return { cell, kind: 'miss' };
  if (!ship.cells.every(position => board.shots.has(position))) {
    return { cell, kind: 'hit' };
  }
  ship.sunk = true;
  return { cell, kind: 'sunk', name: ship.name, cells: [...ship.cells] };
}

export function fleetSunk(board) {
  return board.ships.size === FLEET.length && [...board.ships.values()].every(ship => ship.sunk);
}
