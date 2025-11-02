<template>
  <div class="schedule-convert">
    <header class="convert-header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="goHome">← 返回</button>
          <h1>📅 课表解析转换</h1>
          <div></div>
        </div>
      </div>
    </header>

    <main class="convert-main">
      <div class="container">
        <div class="convert-container">
          <!-- 使用说明 -->
          <div class="info-section card">
            <h3>📝 使用说明</h3>
            <ul>
              <li>上传CSV格式的课表文件</li>
              <li>AI将自动解析课程信息</li>
              <li>可选择指定学期开始日期（可选）</li>
              <li>下载生成的ICS日历文件</li>
              <li>导入到你的日历应用（如iPhone日历、Google日历等）</li>
            </ul>
          </div>

          <!-- 文件上传区域 -->
          <div class="upload-section card">
            <h3>📤 上传课表文件</h3>
            <div class="upload-area" @click="triggerFileInput" @dragover.prevent @drop.prevent="handleDrop">
              <input 
                ref="fileInput" 
                type="file" 
                accept=".csv" 
                @change="handleFileSelect" 
                style="display: none"
              >
              <div v-if="!selectedFile" class="upload-placeholder">
                <div class="upload-icon">📎</div>
                <p>点击选择文件或拖拽文件到此处</p>
                <p class="upload-hint">支持CSV格式</p>
              </div>
              <div v-else class="file-info">
                <div class="file-name">📄 {{ selectedFile.name }}</div>
                <div class="file-size">大小: {{ formatFileSize(selectedFile.size) }}</div>
                <button class="remove-file" @click.stop="removeFile">✕</button>
              </div>
            </div>

            <!-- 学期开始日期 -->
            <div class="date-input">
              <label>学期开始日期（可选）：</label>
              <input 
                type="date" 
                v-model="semesterStart"
                class="input"
              >
              <span class="hint">默认为当前周的周一</span>
            </div>

            <!-- 操作按钮 -->
            <div class="actions">
              <button 
                class="btn btn-primary" 
                @click="convertFile"
                :disabled="!selectedFile || converting"
              >
                <span v-if="!converting">🚀 开始转换</span>
                <span v-else>
                  <span class="loading"></span>
                  转换中...
                </span>
              </button>

              <button 
                class="btn btn-secondary" 
                @click="parseFile"
                :disabled="!selectedFile || converting"
              >
                <span v-if="!parsing">🔍 预览解析</span>
                <span v-else>
                  <span class="loading"></span>
                  解析中...
                </span>
              </button>
            </div>
          </div>

          <!-- 解析预览 -->
          <div v-if="parseResult" class="preview-section card">
            <h3>🔍 解析预览</h3>
            <div class="preview-stats">
              <span class="stat">共 {{ parseResult.total }} 门课程</span>
            </div>
            <div class="preview-list">
              <div 
                v-for="(course, index) in parseResult.courses" 
                :key="index"
                class="preview-item"
              >
                <div class="course-header">
                  <span class="course-name">{{ course.course_name }}</span>
                  <span class="course-weeks">{{ course.weeks }}</span>
                </div>
                <div class="course-details">
                  <span v-if="course.weekday">📅 {{ course.weekday }}</span>
                  <span v-if="course.time">🕐 {{ course.time }}</span>
                  <span v-if="course.location">📍 {{ course.location }}</span>
                  <span v-if="course.teacher">👨‍🏫 {{ course.teacher }}</span>
                </div>
                <div v-if="course.note" class="course-note">
                  {{ course.note }}
                </div>
              </div>
            </div>
          </div>

          <!-- 错误提示 -->
          <div v-if="errorMessage" class="error-section card">
            <h3>❌ 错误</h3>
            <p>{{ errorMessage }}</p>
          </div>

          <!-- 成功提示 -->
          <div v-if="successMessage" class="success-section card">
            <h3>✅ 成功</h3>
            <p>{{ successMessage }}</p>
            <a v-if="downloadUrl" :href="downloadUrl" :download="downloadFileName" class="btn btn-primary">
              📥 下载ICS文件
            </a>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { scheduleApi } from '@/api'

const router = useRouter()

const fileInput = ref(null)
const selectedFile = ref(null)
const semesterStart = ref('')
const converting = ref(false)
const parsing = ref(false)
const parseResult = ref(null)
const errorMessage = ref('')
const successMessage = ref('')
const downloadUrl = ref('')
const downloadFileName = ref('schedule.ics')

const goHome = () => {
  router.push('/')
}

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event) => {
  const file = event.target.files?.[0]
  if (file) {
    selectedFile.value = file
    errorMessage.value = ''
    successMessage.value = ''
    parseResult.value = null
  }
}

const handleDrop = (event) => {
  const file = event.dataTransfer?.files?.[0]
  if (file && file.name.endsWith('.csv')) {
    selectedFile.value = file
    errorMessage.value = ''
    successMessage.value = ''
    parseResult.value = null
  }
}

const removeFile = () => {
  selectedFile.value = null
  parseResult.value = null
  errorMessage.value = ''
  successMessage.value = ''
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const convertFile = async () => {
  if (!selectedFile.value) return

  converting.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const blob = await scheduleApi.convert(
      selectedFile.value, 
      semesterStart.value || null
    )
    
    // 创建下载链接
    downloadUrl.value = URL.createObjectURL(blob)
    downloadFileName.value = `schedule_${new Date().getTime()}.ics`
    successMessage.value = '转换成功！点击下载按钮保存文件。'
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '转换失败，请重试'
  } finally {
    converting.value = false
  }
}

const parseFile = async () => {
  if (!selectedFile.value) return

  parsing.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const result = await scheduleApi.parse(selectedFile.value)
    parseResult.value = result
    successMessage.value = `解析成功，共找到 ${result.total} 门课程`
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '解析失败，请检查文件格式'
  } finally {
    parsing.value = false
  }
}
</script>

<style scoped>
.schedule-convert {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.convert-header {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

.convert-header h1 {
  font-size: 28px;
  font-weight: 600;
}

.convert-main {
  flex: 1;
  padding: 40px 0;
  background: var(--bg-color);
}

.convert-container {
  max-width: 900px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-section,
.upload-section,
.preview-section,
.error-section,
.success-section {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 24px;
  box-shadow: var(--shadow);
}

.info-section h3,
.upload-section h3,
.preview-section h3,
.error-section h3,
.success-section h3 {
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
  color: var(--secondary-color);
  font-weight: bold;
}

.upload-area {
  border: 2px dashed var(--border-color);
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 24px;
}

.upload-area:hover {
  border-color: var(--primary-color);
  background: rgba(79, 70, 229, 0.05);
}

.upload-placeholder p {
  margin: 8px 0;
}

.upload-hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.file-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.file-name {
  font-weight: 500;
  color: var(--text-primary);
}

.file-size {
  font-size: 14px;
  color: var(--text-secondary);
}

.remove-file {
  background: var(--danger-color);
  color: white;
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.date-input {
  margin-bottom: 24px;
}

.date-input label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--text-primary);
}

.date-input .input {
  margin-bottom: 4px;
}

.hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.actions {
  display: flex;
  gap: 12px;
}

.actions .btn {
  flex: 1;
}

.preview-stats {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.stat {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(79, 70, 229, 0.1);
  color: var(--primary-color);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.preview-list {
  max-height: 500px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preview-item {
  background: var(--bg-color);
  border-radius: 8px;
  padding: 16px;
  border-left: 3px solid var(--primary-color);
}

.course-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.course-name {
  font-weight: 600;
  color: var(--text-primary);
  font-size: 16px;
}

.course-weeks {
  font-size: 12px;
  background: var(--primary-color);
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
}

.course-details {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 14px;
  color: var(--text-secondary);
}

.course-details span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.course-note {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-secondary);
  font-style: italic;
}

.error-section {
  background: #fef2f2;
  border-left: 4px solid var(--danger-color);
}

.success-section {
  background: #f0fdf4;
  border-left: 4px solid var(--secondary-color);
}

.error-section p,
.success-section p {
  margin-bottom: 12px;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .actions {
    flex-direction: column;
  }
}
</style>

