export const emptyGarden = () => Array<number>(64).fill(0)
export const validGarden = (value: unknown): value is number[] => Array.isArray(value) && value.length === 64 && value.every(v => Number.isInteger(v) && v >= 0 && v <= 4)
export function tend(cells: number[], index: number, tool: string) { return cells.map((v, i) => i !== index ? v : tool === 'Erase' ? 0 : tool === 'Plant' ? v || 1 : v ? Math.min(4, v + 1) : 0) }
export const rainOn = (cells: number[]) => cells.map(v => v ? Math.min(4, v + 1) : 0)
