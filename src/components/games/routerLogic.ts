// Connections are clockwise: north, east, south, west.
export const rotate = (mask: number) => ((mask << 1) & 15) | (mask >> 3)
export const paths = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 2, 3, 4],
  [0, 1, 6, 11, 12, 7, 8, 9, 4],
  [0, 5, 10, 11, 6, 7, 12, 17, 18, 13, 14, 9, 4],
  [0, 1, 6, 5, 10, 15, 16, 11, 12, 17, 22, 23, 18, 13, 8, 9, 4],
  [0, 5, 10, 15, 20, 21, 16, 11, 6, 1, 2, 7, 12, 17, 22, 23, 24, 19, 18, 13, 8, 3, 4],
]
function direction(from: number, to: number) { return to === from - 5 ? 0 : to === from + 1 ? 1 : to === from + 5 ? 2 : 3 }
export function solution(path: number[]) {
  const cells: number[] = Array.from({ length: 25 }, (_, i) => i % 3 === 0 ? 5 : 3)
  path.forEach((cell, index) => {
    cells[cell] = (1 << (index ? direction(cell, path[index - 1]) : 3)) | (1 << (index < path.length - 1 ? direction(cell, path[index + 1]) : 1))
  })
  return cells
}
export function initialBoard(level: number) { return solution(paths[level]).map((mask, i) => { for (let n = 0; n < (i + level + 1) % 4; n++) mask = rotate(mask); return mask }) }
export function trace(cells: number[]) {
  let cell = 0, incoming = 3
  const visited: number[] = []
  while (!visited.includes(cell)) {
    visited.push(cell)
    if (!(cells[cell] & (1 << incoming))) return { success: false, visited }
    const exit = [0, 1, 2, 3].find(d => d !== incoming && (cells[cell] & (1 << d)))
    if (exit === undefined) break
    if (cell === 4 && exit === 1) return { success: true, visited }
    if ((exit === 0 && cell < 5) || (exit === 1 && cell % 5 === 4) || (exit === 2 && cell >= 20) || (exit === 3 && cell % 5 === 0)) break
    cell += [-5, 1, 5, -1][exit]
    incoming = (exit + 2) % 4
  }
  return { success: false, visited }
}
