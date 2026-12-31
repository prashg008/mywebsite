export const gridSize = (round: number) => Math.min(5, 2 + Math.floor(round / 3))
export function choosePixel(round: number) { return Math.floor(Math.random() * gridSize(round) ** 2) }
export function pixelChoice(round: number, score: number, correct: boolean) { return { round: correct ? round + 1 : round, score: correct ? score + 1 : score, complete: correct && round === 9 } }
