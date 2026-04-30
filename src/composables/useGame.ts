import { ref, computed, reactive } from 'vue'
import type { Gem, GameBoard, Position, GameState, GameSettings } from '../types/game'
import { 
  BOARD_SIZE, 
  GEM_TYPES, 
  SCORE_3, 
  SCORE_4, 
  SCORE_5_PLUS, 
  COMBO_BONUS,
  LEVEL_TARGETS,
  DEFAULT_SETTINGS,
  ANIMATION_DURATION
} from '../constants/game'

let gemIdCounter = 0

export function useGame() {
  const board = ref<GameBoard>([])
  const selectedGem = ref<Position | null>(null)
  const isAnimating = ref(false)
  
  const gameState = reactive<GameState>({
    score: 0,
    level: 1,
    targetScore: LEVEL_TARGETS[0],
    combo: 0,
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    levelComplete: false
  })

  const settings = reactive<GameSettings>({
    ...DEFAULT_SETTINGS
  })

  const animationDuration = computed(() => ANIMATION_DURATION[settings.animationSpeed])

  function getRandomGemType() {
    return GEM_TYPES[Math.floor(Math.random() * GEM_TYPES.length)]
  }

  function createGem(row: number, col: number, type?: number): Gem {
    return {
      type: (type ?? getRandomGemType()) as Gem['type'],
      row,
      col,
      id: gemIdCounter++
    }
  }

  function initializeBoard() {
    board.value = []
    for (let row = 0; row < BOARD_SIZE; row++) {
      board.value[row] = []
      for (let col = 0; col < BOARD_SIZE; col++) {
        let gem: Gem
        let attempts = 0
        do {
          gem = createGem(row, col)
          attempts++
        } while (hasInitialMatches(row, col, gem.type) && attempts < 100)
        board.value[row][col] = gem
      }
    }
  }

  function hasInitialMatches(row: number, col: number, type: number): boolean {
    if (col >= 2) {
      const left1 = board.value[row][col - 1]
      const left2 = board.value[row][col - 2]
      if (left1?.type === type && left2?.type === type) {
        return true
      }
    }
    
    if (row >= 2) {
      const up1 = board.value[row - 1]?.[col]
      const up2 = board.value[row - 2]?.[col]
      if (up1?.type === type && up2?.type === type) {
        return true
      }
    }
    
    return false
  }

  function isAdjacent(pos1: Position, pos2: Position): boolean {
    const rowDiff = Math.abs(pos1.row - pos2.row)
    const colDiff = Math.abs(pos1.col - pos2.col)
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)
  }

  function swapGems(pos1: Position, pos2: Position) {
    const gem1 = board.value[pos1.row][pos1.col]
    const gem2 = board.value[pos2.row][pos2.col]
    
    if (!gem1 || !gem2) return

    board.value[pos1.row][pos1.col] = gem2
    board.value[pos2.row][pos2.col] = gem1

    gem1.row = pos2.row
    gem1.col = pos2.col
    gem2.row = pos1.row
    gem2.col = pos1.col
  }

  function findMatches(): Position[] {
    const matches: Position[] = []
    const visited = new Set<string>()

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const key = `${row},${col}`
        if (visited.has(key)) continue

        const gem = board.value[row][col]
        if (!gem) continue

        const horizontalMatch = getHorizontalMatch(row, col, gem.type)
        const verticalMatch = getVerticalMatch(row, col, gem.type)

        if (horizontalMatch.length >= 3) {
          horizontalMatch.forEach(pos => {
            const k = `${pos.row},${pos.col}`
            if (!visited.has(k)) {
              visited.add(k)
              matches.push(pos)
            }
          })
        }

        if (verticalMatch.length >= 3) {
          verticalMatch.forEach(pos => {
            const k = `${pos.row},${pos.col}`
            if (!visited.has(k)) {
              visited.add(k)
              matches.push(pos)
            }
          })
        }
      }
    }

    return matches
  }

  function getHorizontalMatch(row: number, col: number, type: number): Position[] {
    const matches: Position[] = [{ row, col }]
    
    let c = col - 1
    while (c >= 0 && board.value[row][c]?.type === type) {
      matches.push({ row, col: c })
      c--
    }
    
    c = col + 1
    while (c < BOARD_SIZE && board.value[row][c]?.type === type) {
      matches.push({ row, col: c })
      c++
    }
    
    return matches.length >= 3 ? matches : []
  }

  function getVerticalMatch(row: number, col: number, type: number): Position[] {
    const matches: Position[] = [{ row, col }]
    
    let r = row - 1
    while (r >= 0 && board.value[r][col]?.type === type) {
      matches.push({ row: r, col })
      r--
    }
    
    r = row + 1
    while (r < BOARD_SIZE && board.value[r][col]?.type === type) {
      matches.push({ row: r, col })
      r++
    }
    
    return matches.length >= 3 ? matches : []
  }

  function calculateScore(matches: Position[]): number {
    const matchGroups = groupMatches(matches)
    let score = 0
    
    matchGroups.forEach(group => {
      const size = group.length
      if (size === 3) score += SCORE_3
      else if (size === 4) score += SCORE_4
      else if (size >= 5) score += SCORE_5_PLUS
    })
    
    return score
  }

  function groupMatches(matches: Position[]): Position[][] {
    const groups: Position[][] = []
    const visited = new Set<string>()
    
    matches.forEach(pos => {
      const key = `${pos.row},${pos.col}`
      if (visited.has(key)) return
      
      const group: Position[] = []
      const queue: Position[] = [pos]
      
      while (queue.length > 0) {
        const current = queue.shift()!
        const currentKey = `${current.row},${current.col}`
        
        if (visited.has(currentKey)) continue
        visited.add(currentKey)
        group.push(current)
        
        const gem = board.value[current.row][current.col]
        if (!gem) continue
        
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]]
        for (const [dr, dc] of directions) {
          const nr = current.row + dr
          const nc = current.col + dc
          const neighborKey = `${nr},${nc}`
          
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && !visited.has(neighborKey)) {
            const neighborGem = board.value[nr][nc]
            if (neighborGem?.type === gem.type) {
              queue.push({ row: nr, col: nc })
            }
          }
        }
      }
      
      if (group.length >= 3) {
        groups.push(group)
      }
    })
    
    return groups
  }

  function removeMatches(matches: Position[]) {
    matches.forEach(({ row, col }) => {
      board.value[row][col] = null
    })
  }

  function applyGravity() {
    for (let col = 0; col < BOARD_SIZE; col++) {
      let writeRow = BOARD_SIZE - 1
      
      for (let row = BOARD_SIZE - 1; row >= 0; row--) {
        if (board.value[row][col] !== null) {
          if (row !== writeRow) {
            board.value[writeRow][col] = board.value[row][col]
            board.value[writeRow][col]!.row = writeRow
            board.value[row][col] = null
          }
          writeRow--
        }
      }
    }
  }

  function fillEmptySpaces() {
    for (let col = 0; col < BOARD_SIZE; col++) {
      for (let row = 0; row < BOARD_SIZE; row++) {
        if (board.value[row][col] === null) {
          const gem = createGem(row, col)
          gem.isNew = true
          board.value[row][col] = gem
        }
      }
    }
  }

  function resetNewGemFlags() {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board.value[row][col]) {
          board.value[row][col]!.isNew = false
        }
      }
    }
  }

  async function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  async function handleSwap(pos1: Position, pos2: Position) {
    if (isAnimating.value) return
    isAnimating.value = true

    swapGems(pos1, pos2)
    await delay(animationDuration.value)

    let matches = findMatches()
    
    if (matches.length === 0) {
      swapGems(pos1, pos2)
      await delay(animationDuration.value)
      isAnimating.value = false
      return
    }

    let combo = 0
    
    while (matches.length > 0) {
      combo++
      gameState.combo = combo
      
      const score = calculateScore(matches)
      const bonus = combo > 1 ? (combo - 1) * COMBO_BONUS : 0
      gameState.score += score + bonus
      
      removeMatches(matches)
      await delay(animationDuration.value)
      
      applyGravity()
      await delay(animationDuration.value * 0.5)
      
      fillEmptySpaces()
      await delay(animationDuration.value * 0.5)
      
      resetNewGemFlags()
      
      matches = findMatches()
    }

    gameState.combo = 0
    checkGameState()
    isAnimating.value = false
  }

  function checkGameState() {
    if (gameState.score >= gameState.targetScore) {
      gameState.levelComplete = true
    }
  }

  function startGame() {
    gameState.score = 0
    gameState.level = 1
    gameState.targetScore = LEVEL_TARGETS[0]
    gameState.combo = 0
    gameState.isPlaying = true
    gameState.isPaused = false
    gameState.gameOver = false
    gameState.levelComplete = false
    selectedGem.value = null
    gemIdCounter = 0
    initializeBoard()
  }

  function nextLevel() {
    gameState.level++
    gameState.targetScore = LEVEL_TARGETS[Math.min(gameState.level - 1, LEVEL_TARGETS.length - 1)]
    gameState.levelComplete = false
    gemIdCounter = 0
    initializeBoard()
  }

  function pauseGame() {
    gameState.isPaused = true
  }

  function resumeGame() {
    gameState.isPaused = false
  }

  function toggleSound() {
    settings.soundEnabled = !settings.soundEnabled
  }

  function setAnimationSpeed(speed: 'slow' | 'normal' | 'fast') {
    settings.animationSpeed = speed
  }

  function toggleTheme() {
    settings.theme = settings.theme === 'light' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', settings.theme)
  }

  function selectGem(row: number, col: number) {
    if (isAnimating.value || gameState.isPaused || !gameState.isPlaying) return
    
    const pos = { row, col }
    
    if (selectedGem.value === null) {
      selectedGem.value = pos
    } else if (selectedGem.value.row === row && selectedGem.value.col === col) {
      selectedGem.value = null
    } else if (isAdjacent(selectedGem.value, pos)) {
      handleSwap(selectedGem.value, pos)
      selectedGem.value = null
    } else {
      selectedGem.value = pos
    }
  }

  return {
    board,
    selectedGem,
    isAnimating,
    gameState,
    settings,
    animationDuration,
    startGame,
    nextLevel,
    pauseGame,
    resumeGame,
    selectGem,
    toggleSound,
    setAnimationSpeed,
    toggleTheme
  }
}
