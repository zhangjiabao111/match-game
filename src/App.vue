<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGame } from './composables/useGame'
import { GEM_EMOJIS } from './constants/game'

const {
  board,
  selectedGem,
  isAnimating,
  gameState,
  settings,
  startGame,
  nextLevel,
  pauseGame,
  resumeGame,
  selectGem,
  toggleSound,
  setAnimationSpeed,
  toggleTheme
} = useGame()

const showSettings = ref(false)

const progressPercentage = computed(() => {
  return Math.min((gameState.score / gameState.targetScore) * 100, 100)
})

function openSettings() {
  showSettings.value = true
}

function closeSettings() {
  showSettings.value = false
}

function handleStartGame() {
  startGame()
}

function handleNextLevel() {
  nextLevel()
}
</script>

<template>
  <div class="game-container">
    <div class="game-header">
      <h1 class="game-title">消消乐</h1>
      <div class="game-stats">
        <div class="stat">
          <div class="stat-label">关卡</div>
          <div class="stat-value">{{ gameState.level }}</div>
        </div>
        <div class="stat">
          <div class="stat-label">分数</div>
          <div class="stat-value">{{ gameState.score }}</div>
        </div>
        <div class="stat">
          <div class="stat-label">目标</div>
          <div class="stat-value">{{ gameState.targetScore }}</div>
        </div>
        <div v-if="gameState.combo > 0" class="stat">
          <div class="stat-label">连击</div>
          <div class="stat-value">{{ gameState.combo }}x</div>
        </div>
      </div>
      <div v-if="gameState.isPlaying" class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }"></div>
      </div>
    </div>

    <div v-if="!gameState.isPlaying" class="game-board" style="opacity: 0.3;">
      <div v-for="row in 8" :key="row" class="gem-cell disabled">
        <div class="gem gem-0">💎</div>
      </div>
    </div>

    <div v-else class="game-board">
      <template v-for="(row, rowIndex) in board" :key="rowIndex">
        <div
          v-for="(gem, colIndex) in row"
          :key="gem?.id ?? `${rowIndex}-${colIndex}`"
          class="gem-cell"
          :class="{
            selected: selectedGem?.row === rowIndex && selectedGem?.col === colIndex
          }"
          @click="selectGem(rowIndex, colIndex)"
        >
          <div
            v-if="gem"
            class="gem"
            :class="[
              `gem-${gem.type}`,
              {
                'is-new': gem.isNew
              }
            ]"
          >
            {{ GEM_EMOJIS[gem.type] }}
          </div>
        </div>
      </template>
    </div>

    <div class="game-controls">
      <button
        v-if="!gameState.isPlaying"
        class="btn btn-primary"
        @click="handleStartGame"
      >
        🎮 开始游戏
      </button>
      
      <template v-else>
        <button
          v-if="!gameState.isPaused"
          class="btn btn-secondary btn-icon"
          @click="pauseGame"
          title="暂停"
        >
          ⏸️
        </button>
        <button
          v-else
          class="btn btn-secondary btn-icon"
          @click="resumeGame"
          title="继续"
        >
          ▶️
        </button>
        
        <button
          class="btn btn-secondary btn-icon"
          @click="toggleTheme"
          :title="settings.theme === 'light' ? '切换到深色主题' : '切换到浅色主题'"
        >
          {{ settings.theme === 'light' ? '🌙' : '☀️' }}
        </button>
        
        <button
          class="btn btn-secondary btn-icon"
          @click="openSettings"
          title="设置"
        >
          ⚙️
        </button>
        
        <button
          class="btn btn-secondary btn-icon"
          @click="handleStartGame"
          title="重新开始"
        >
          🔄
        </button>
      </template>
    </div>

    <div v-if="gameState.levelComplete" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">🎉 恭喜过关！</h2>
        <p class="modal-message">
          你已完成第 {{ gameState.level }} 关
        </p>
        <div class="modal-score">{{ gameState.score }}</div>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="handleNextLevel">
            下一关 ➡️
          </button>
          <button class="btn btn-secondary" @click="handleStartGame">
            重新开始
          </button>
        </div>
      </div>
    </div>

    <div v-if="gameState.isPaused && !showSettings" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">⏸️ 游戏暂停</h2>
        <p class="modal-message">
          休息一下，准备好了再继续！
        </p>
        <div class="modal-actions">
          <button class="btn btn-primary" @click="resumeGame">
            ▶️ 继续游戏
          </button>
          <button class="btn btn-secondary" @click="handleStartGame">
            🔄 重新开始
          </button>
        </div>
      </div>
    </div>

    <div v-if="showSettings" class="modal-overlay" @click.self="closeSettings">
      <div class="modal settings-panel">
        <h2 class="modal-title">⚙️ 设置</h2>
        
        <div class="settings-section">
          <label class="settings-label">动画速度</label>
          <div class="speed-buttons">
            <button
              class="speed-btn"
              :class="{ active: settings.animationSpeed === 'slow' }"
              @click="setAnimationSpeed('slow')"
            >
              🐢 慢
            </button>
            <button
              class="speed-btn"
              :class="{ active: settings.animationSpeed === 'normal' }"
              @click="setAnimationSpeed('normal')"
            >
              🐇 中
            </button>
            <button
              class="speed-btn"
              :class="{ active: settings.animationSpeed === 'fast' }"
              @click="setAnimationSpeed('fast')"
            >
              🚀 快
            </button>
          </div>
        </div>

        <div class="settings-section">
          <label class="settings-label">音效</label>
          <div class="toggle-switch">
            <span class="toggle-label">{{ settings.soundEnabled ? '🔊 开启' : '🔇 关闭' }}</span>
            <div
              class="toggle"
              :class="{ active: settings.soundEnabled }"
              @click="toggleSound"
            >
              <div class="toggle-thumb"></div>
            </div>
          </div>
        </div>

        <div class="settings-section">
          <label class="settings-label">主题</label>
          <div class="toggle-switch">
            <span class="toggle-label">{{ settings.theme === 'light' ? '☀️ 浅色' : '🌙 深色' }}</span>
            <div
              class="toggle"
              :class="{ active: settings.theme === 'dark' }"
              @click="toggleTheme"
            >
              <div class="toggle-thumb"></div>
            </div>
          </div>
        </div>

        <div class="modal-actions" style="margin-top: 2rem;">
          <button class="btn btn-primary" @click="closeSettings">
            完成 ✓
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
