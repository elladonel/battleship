export const SIZE = 10;
export const CELLS = Array.from({ length: SIZE ** 2 }, (_, index) => index);
const SHIP_LENGTHS = [5, 4, 3, 3, 2];
const defineFleet = names => names.map((name, index) => ({ name, length: SHIP_LENGTHS[index] }));
export const CAL_FLEET = defineFleet(['Devin Cloud', 'Devin Desktop', 'Devin Bots', 'Devin Security', 'Devin Review']);
export const DEVIN_FLEET = defineFleet(['Legacy COBOL', 'Dead Code', 'Merge Conflict', 'Flaky Test', 'Null Pointer']);

export function createBoard(fleet = CAL_FLEET) {
  return { fleet, ships: new Map(), shots: new Set() };
}

export function isCell(cell) {
  return Number.isInteger(cell) && cell >= 0 && cell < CELLS.length;
}

export function coordinate(cell) {
  return `${String.fromCharCode(65 + cell % SIZE)}${Math.floor(cell / SIZE) + 1}`;
}

export function adjacentCell(cell, key) {
  const col = cell % SIZE;
  switch (key) {
    case 'ArrowLeft': return col > 0 ? cell - 1 : cell;
    case 'ArrowRight': return col < SIZE - 1 ? cell + 1 : cell;
    case 'ArrowUp': return cell >= SIZE ? cell - SIZE : cell;
    case 'ArrowDown': return cell < CELLS.length - SIZE ? cell + SIZE : cell;
    default: return null;
  }
}

export function shipAt(board, cell) {
  return [...board.ships.values()].find(ship => ship.cells.includes(cell));
}

export function placement(board, name, start, vertical = false) {
  const ship = board.fleet.find(ship => ship.name === name);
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

export function randomBoard(random = Math.random, fleet = CAL_FLEET) {
  const board = createBoard(fleet);
  for (const { name } of board.fleet) {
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
  return board.ships.size === board.fleet.length && [...board.ships.values()].every(ship => ship.sunk);
}
