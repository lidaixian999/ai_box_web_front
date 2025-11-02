<template>
  <div class="tarot">
    <header class="tarot-header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="goHome">← 返回</button>
          <h1>🔮 塔罗牌占卜</h1>
          <div></div>
        </div>
      </div>
    </header>

    <main class="tarot-main">
      <div class="container">
        <div class="tarot-container">
          <!-- 使用说明 -->
          <div class="info-section card">
            <h3>📖 使用说明</h3>
            <ul>
              <li>在下方输入框中输入你的问题</li>
              <li>AI 将为你抽取三张塔罗牌</li>
              <li>每张牌都有详细解读</li>
              <li>最后给出整体解读和建议</li>
            </ul>
          </div>

          <!-- 输入区域 -->
          <div class="input-section card">
            <h3>💭 提出你的问题</h3>
            <div class="input-wrapper">
              <textarea
                v-model="question"
                placeholder="例如：我的工作前景如何？"
                class="textarea"
                rows="3"
              ></textarea>
              <button 
                class="btn btn-primary" 
                @click="divine"
                :disabled="!question.trim() || loading"
              >
                <span v-if="!loading">🔮 开始占卜</span>
                <span v-else>
                  <span class="loading"></span>
                  占卜中...
                </span>
              </button>
            </div>
          </div>

          <!-- 占卜结果 -->
          <div v-if="result && !loading" class="result-section">
            <!-- 三张牌 -->
            <div class="cards-container">
              <div 
                v-for="(card, index) in result.cards" 
                :key="index"
                class="card-item"
              >
                <div class="card-number">{{ index + 1 }}</div>
                <div class="card-name">{{ card.name }}</div>
                <div class="card-position" :class="card.position === '逆位' ? 'reversed' : ''">
                  {{ card.position }}
                </div>
                <div class="card-interpretation">
                  {{ card.interpretation }}
                </div>
              </div>
            </div>

            <!-- 整体解读 -->
            <div class="overall-section card">
              <h3>🌟 整体解读</h3>
              <p class="overall-text">{{ result.overall_interpretation }}</p>
            </div>

            <!-- 再次占卜按钮 -->
            <div class="actions">
              <button class="btn btn-primary" @click="reset">
                再问一次
              </button>
            </div>
          </div>

          <!-- 错误提示 -->
          <div v-if="errorMessage" class="error-section card">
            <h3>❌ 错误</h3>
            <p>{{ errorMessage }}</p>
            <button class="btn btn-secondary" @click="errorMessage = ''">
              关闭
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { tarotApi } from '@/api'

const router = useRouter()

const question = ref('')
const loading = ref(false)
const result = ref(null)
const errorMessage = ref('')

const goHome = () => {
  router.push('/')
}

const divine = async () => {
  const q = question.value.trim()
  if (!q || loading.value) return

  loading.value = true
  errorMessage.value = ''
  result.value = null

  try {
    const response = await tarotApi.divine(q)
    result.value = response
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '占卜失败，请重试'
  } finally {
    loading.value = false
  }
}

const reset = () => {
  result.value = null
  question.value = ''
  errorMessage.value = ''
}
</script>

<style scoped>
.tarot {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.tarot-header {
  background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
  color: white;
  padding: 20px 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 14px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.tarot-header h1 {
  font-size: 28px;
  font-weight: 600;
}

.tarot-main {
  flex: 1;
  padding: 40px 0;
  background: var(--bg-color);
}

.tarot-container {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-section,
.input-section,
.overall-section,
.error-section {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow);
}

.info-section h3,
.input-section h3,
.overall-section h3,
.error-section h3 {
  font-size: 20px;
  margin-bottom: 16px;
  color: var(--text-primary);
}

.info-section ul {
  list-style: none;
  padding: 0;
}

.info-section li {
  padding: 8px 0;
  color: var(--text-secondary);
  padding-left: 20px;
  position: relative;
}

.info-section li::before {
  content: '✨';
  position: absolute;
  left: 0;
}

.input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-wrapper .textarea {
  margin-bottom: 4px;
}

.result-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.card-item {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow);
  transition: all 0.3s;
  position: relative;
  border: 2px solid transparent;
}

.card-item:hover {
  box-shadow: var(--shadow-lg);
  border-color: #a855f7;
}

.card-number {
  position: absolute;
  top: -12px;
  right: 16px;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
}

.card-name {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.card-position {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(34, 197, 94, 0.1);
  color: #16a34a;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 16px;
}

.card-position.reversed {
  background: rgba(239, 68, 68, 0.1);
  color: #dc2626;
}

.card-interpretation {
  color: var(--text-secondary);
  line-height: 1.8;
  font-size: 14px;
}

.overall-text {
  color: var(--text-primary);
  line-height: 1.8;
  font-size: 15px;
  white-space: pre-wrap;
}

.error-section {
  background: #fef2f2;
  border-left: 4px solid var(--danger-color);
}

.error-section p {
  margin-bottom: 12px;
  color: var(--text-primary);
}

.actions {
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .cards-container {
    grid-template-columns: 1fr;
  }
}
</style>

