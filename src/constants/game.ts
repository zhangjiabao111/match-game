import type { GemType, GameSettings } from '../types/game'

export const BOARD_SIZE = 8

export const GEM_TYPES: GemType[] = [0, 1, 2, 3, 4, 5]

export const GEM_COLORS: Record<GemType, string> = {
  0: '#FF6B6B',
  1: '#4ECDC4',
  2: '#FFE66D',
  3: '#95E1D3',
  4: '#F38181',
  5: '#AA96DA',
}

export const SCORE_3 = 10
export const SCORE_4 = 20
export const SCORE_5_PLUS = 30

export const COMBO_BONUS = 5

export const LEVEL_TARGETS: number[] = [
  200,
  500,
  1000,
  2000,
  4000,
  8000,
  16000,
  32000,
]

export const ANIMATION_DURATION: Record<string, number> = {
  slow: 500,
  normal: 300,
  fast: 150,
}

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  animationSpeed: 'normal',
  theme: 'light',
}

export const GEM_EMOJIS: Record<GemType, string> = {
  0: '🔴',
  1: '🟢',
  2: '🟡',
  3: '🟦',
  4: '🔶',
  5: '💜',
}
