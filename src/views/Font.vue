<template>
  <div class="font-tool">
    <header class="font-header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="goHome">← 返回</button>
          <h1>🔤 字体点阵生成</h1>
          <div></div>
        </div>
      </div>
    </header>

    <main class="font-main">
      <div class="container">
        <div class="font-container">
          <!-- 使用说明 -->
          <div class="info-section card">
            <h3>📖 使用说明</h3>
            <ul>
              <li>支持 HZK（汉字）和 ASC（ASCII）字体</li>
              <li>可以生成 C51 格式的字体数组代码</li>
              <li>支持预览字符点阵效果</li>
              <li>适用于嵌入式开发中的字体提取需求</li>
            </ul>
          </div>

          <!-- 字符预览 -->
          <div class="preview-section card">
            <h3>🔍 字符预览</h3>
            <div class="preview-form">
              <input 
                v-model="previewChar"
                placeholder="输入单个字符"
                class="input"
                maxlength="1"
              />
              <select v-model="previewFontType" class="input">
                <option value="HZK">HZK (汉字)</option>
                <option value="ASC">ASC (ASCII)</option>
              </select>
              <select v-model="previewFontSize" class="input">
                <option value="12">12号</option>
              </select>
              <button 
                class="btn btn-secondary" 
                @click="previewCharacter"
                :disabled="!previewChar.trim() || loadingPreview"
              >
                <span v-if="!loadingPreview">预览</span>
                <span v-else>
                  <span class="loading"></span>
                </span>
              </button>
            </div>

            <div v-if="previewResult" class="preview-result">
              <div class="preview-label">点阵效果：</div>
              <div class="preview-grid">
                <pre>{{ previewResult.preview.join('\n') }}</pre>
              </div>
            </div>
          </div>

          <!-- 代码生成 -->
          <div class="generate-section card">
            <h3>⚙️ 生成 C51 代码</h3>
            <div class="generate-form">
              <textarea
                v-model="generateText"
                placeholder="输入要转换的文本"
                class="textarea"
                rows="3"
              ></textarea>
              
              <div class="form-row">
                <label>字体类型：</label>
                <select v-model="generateFontType" class="input">
                  <option value="HZK">HZK (汉字)</option>
                  <option value="ASC">ASC (ASCII)</option>
                </select>
              </div>

              <div class="form-row">
                <label>字体大小：</label>
                <select v-model="generateFontSize" class="input">
                  <option value="12">12号</option>
                </select>
              </div>

              <div class="form-row">
                <label>排列方式：</label>
                <select v-model="generateArrangement" class="input">
                  <option value="horizontal">水平</option>
                  <option value="vertical">垂直</option>
                </select>
              </div>

              <div class="form-row">
                <label>数组名称：</label>
                <input
                  v-model="arrayName"
                  placeholder="留空使用默认名称"
                  class="input"
                />
              </div>

              <button 
                class="btn btn-primary" 
                @click="generateCode"
                :disabled="!generateText.trim() || loadingGenerate"
              >
                <span v-if="!loadingGenerate">生成代码</span>
                <span v-else>
                  <span class="loading"></span>
                  生成中...
                </span>
              </button>
            </div>
          </div>

          <!-- 代码结果 -->
          <div v-if="codeResult" class="code-section card">
            <div class="code-header">
              <h3>📝 生成的代码</h3>
              <button class="btn btn-secondary" @click="copyCode">
                {{ copied ? '已复制' : '复制代码' }}
              </button>
            </div>
            <pre class="code-content">{{ codeResult }}</pre>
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
import { fontApi } from '@/api'

const router = useRouter()

const previewChar = ref('')
const previewFontType = ref('HZK')
const previewFontSize = ref('12')
const previewResult = ref(null)
const loadingPreview = ref(false)

const generateText = ref('')
const generateFontType = ref('HZK')
const generateFontSize = ref('12')
const generateArrangement = ref('horizontal')
const arrayName = ref('')
const codeResult = ref('')
const loadingGenerate = ref(false)

const errorMessage = ref('')
const copied = ref(false)

const goHome = () => {
  router.push('/')
}

const previewCharacter = async () => {
  const char = previewChar.value.trim()
  if (!char || loadingPreview.value) return

  loadingPreview.value = true
  errorMessage.value = ''

  try {
    const response = await fontApi.preview(char, previewFontType.value, parseInt(previewFontSize.value))
    previewResult.value = response
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '预览失败'
  } finally {
    loadingPreview.value = false
  }
}

const generateCode = async () => {
  const text = generateText.value.trim()
  if (!text || loadingGenerate.value) return

  loadingGenerate.value = true
  errorMessage.value = ''
  codeResult.value = ''

  try {
    const response = await fontApi.generate(
      text,
      generateFontType.value,
      parseInt(generateFontSize.value),
      generateArrangement.value,
      'vertical_upper',
      false,
      arrayName.value
    )
    codeResult.value = response.code
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '生成失败'
  } finally {
    loadingGenerate.value = false
  }
}

const copyCode = async () => {
  if (!codeResult.value) return
  
  try {
    await navigator.clipboard.writeText(codeResult.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    alert('复制失败，请手动复制')
  }
}
</script>

<style scoped>
.font-tool {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.font-header {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

.font-header h1 {
  font-size: 28px;
  font-weight: 600;
}

.font-main {
  flex: 1;
  padding: 40px 0;
  background: var(--bg-color);
}

.font-container {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow);
}

.card h3 {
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
  content: '✓';
  position: absolute;
  left: 0;
  color: #f59e0b;
  font-weight: bold;
}

.preview-form {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 12px;
  margin-bottom: 16px;
}

.generate-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-row {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px;
  align-items: center;
}

.form-row label {
  font-weight: 500;
  color: var(--text-primary);
}

.preview-result {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.preview-label {
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.preview-grid {
  background: var(--bg-color);
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
}

.preview-grid pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.2;
  color: var(--text-primary);
}

.code-section {
  display: flex;
  flex-direction: column;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.code-content {
  background: #1e293b;
  color: #e2e8f0;
  border-radius: 8px;
  padding: 20px;
  overflow-x: auto;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

.error-section {
  background: #fef2f2;
  border-left: 4px solid var(--danger-color);
}

.error-section p {
  margin-bottom: 12px;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .preview-form {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .code-content {
    font-size: 11px;
  }
}
</style>

