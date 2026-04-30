export type GemType = 0 | 1 | 2 | 3 | 4 | 5

export interface Gem {
  type: GemType
  row: number
  col: number
  id: number
  isMatched?: boolean
  isNew?: boolean
}

export interface Position {
  row: number
  col: number
}

export type GameBoard = (Gem | null)[][]

export interface GameState {
  score: number
  level: number
  targetScore: number
  combo: number
  isPlaying: boolean
  isPaused: boolean
  gameOver: boolean
  levelComplete: boolean
}

export interface GameSettings {
  soundEnabled: boolean
  animationSpeed: 'slow' | 'normal' | 'fast'
  theme: 'light' | 'dark'
}

export interface SwapPair {
  from: Position
  to: Position
}
