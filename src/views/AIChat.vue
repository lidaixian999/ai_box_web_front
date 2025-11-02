<template>
  <div class="ai-chat">
    <header class="chat-header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="goHome">← 返回</button>
          <h1>💬 AI智能对话</h1>
          <div></div>
        </div>
      </div>
    </header>

    <main class="chat-main">
      <div class="container">
        <div class="chat-container">
          <!-- 消息列表 -->
          <div class="messages" ref="messagesRef">
            <div v-if="messages.length === 0" class="welcome-message">
              <div class="welcome-icon">👋</div>
              <h2>你好！我是AI助手</h2>
              <p>有什么问题尽管问我吧！</p>
            </div>

            <div 
              v-for="(msg, index) in messages" 
              :key="index" 
              :class="['message', msg.role]"
            >
              <div class="message-content">
                <div class="message-avatar">
                  <span v-if="msg.role === 'user'">👤</span>
                  <span v-else>🤖</span>
                </div>
                <div class="message-text">
                  <pre>{{ msg.content }}</pre>
                </div>
              </div>
              <div class="message-time">{{ msg.time }}</div>
            </div>

            <div v-if="loading" class="message assistant">
              <div class="message-content">
                <div class="message-avatar">🤖</div>
                <div class="message-text">
                  <div class="loading"></div>
                  <span>AI正在思考中...</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 输入区域 -->
          <div class="input-area">
            <div class="input-wrapper">
              <textarea
                v-model="currentMessage"
                @keydown.enter.exact.prevent="sendMessage"
                @keydown.enter.shift.exact=""
                placeholder="输入你的问题... (Enter发送, Shift+Enter换行)"
                class="textarea"
                rows="3"
              ></textarea>
              <button 
                class="send-btn" 
                @click="sendMessage"
                :disabled="!currentMessage.trim() || loading"
              >
                <span v-if="!loading">发送</span>
                <span v-else class="loading-spinner">↻</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { aiApi } from '@/api'

const router = useRouter()

const messages = ref([])
const currentMessage = ref('')
const loading = ref(false)
const messagesRef = ref(null)

const goHome = () => {
  router.push('/')
}

const sendMessage = async () => {
  const message = currentMessage.value.trim()
  if (!message || loading.value) return

  // 添加用户消息
  const userMsg = {
    role: 'user',
    content: message,
    time: getCurrentTime()
  }
  messages.value.push(userMsg)
  currentMessage.value = ''

  // 滚动到底部
  await scrollToBottom()

  // 发送请求
  loading.value = true
  try {
    const response = await aiApi.ask(message)
    const aiMsg = {
      role: 'assistant',
      content: response.answer,
      time: getCurrentTime()
    }
    messages.value.push(aiMsg)
  } catch (error) {
    const errorMsg = {
      role: 'assistant',
      content: `❌ 出错了: ${error.message || '未知错误'}`,
      time: getCurrentTime()
    }
    messages.value.push(errorMsg)
  } finally {
    loading.value = false
    await scrollToBottom()
  }
}

const getCurrentTime = () => {
  const now = new Date()
  return now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesRef.value) {
    messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  }
}
</script>

<style scoped>
.ai-chat {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.chat-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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

.chat-header h1 {
  font-size: 28px;
  font-weight: 600;
}

.chat-main {
  flex: 1;
  padding: 40px 0;
  background: var(--bg-color);
}

.chat-container {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
  background: var(--card-bg);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.messages::-webkit-scrollbar {
  width: 6px;
}

.messages::-webkit-scrollbar-track {
  background: var(--bg-color);
}

.messages::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 3px;
}

.messages::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary);
}

.welcome-message {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary);
}

.welcome-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.welcome-message h2 {
  font-size: 24px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.message {
  display: flex;
  flex-direction: column;
}

.message.user {
  align-items: flex-end;
}

.message.assistant {
  align-items: flex-start;
}

.message-content {
  display: flex;
  gap: 12px;
  max-width: 80%;
}

.message.user .message-content {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: var(--bg-color);
  border-radius: 50%;
}

.message-text {
  background: var(--bg-color);
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: var(--shadow);
}

.message.user .message-text {
  background: var(--primary-color);
  color: white;
}

.message-text pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: inherit;
}

.message-time {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
  padding: 0 8px;
}

.message-time {
  margin-top: 4px;
}

.input-area {
  border-top: 1px solid var(--border-color);
  padding: 16px 24px;
  background: var(--card-bg);
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-wrapper .textarea {
  flex: 1;
}

.send-btn {
  background: var(--primary-color);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  white-space: nowrap;
}

.send-btn:hover:not(:disabled) {
  background: var(--primary-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .chat-container {
    height: calc(100vh - 160px);
  }

  .message-content {
    max-width: 90%;
  }
}
</style>

