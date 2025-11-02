<template>
  <div class="document">
    <header class="document-header">
      <div class="container">
        <div class="header-content">
          <button class="back-btn" @click="goHome">← 返回</button>
          <h1>📚 文档分析助手</h1>
          <div></div>
        </div>
      </div>
    </header>

    <main class="document-main">
      <div class="container">
        <div class="document-container">
          <!-- 使用说明 -->
          <div class="info-section card">
            <h3>📖 使用说明</h3>
            <ul>
              <li>基于 Ollama 和向量数据库的智能文档分析</li>
              <li>支持问答模式（qa）和代码生成模式（code）</li>
              <li>自动从文档库中检索相关信息</li>
              <li>支持实时流式输出长文本</li>
            </ul>
          </div>

          <!-- 查询区域 -->
          <div class="query-section card">
            <h3>💬 提出你的问题</h3>
            <div class="query-form">
              <textarea
                v-model="query"
                placeholder="例如：如何使用GPIO驱动LED？或者：生成一个点亮LED的代码示例"
                class="textarea"
                rows="3"
              ></textarea>

              <div class="form-controls">
                <div class="control-group">
                  <label>查询模式：</label>
                  <select v-model="mode" class="input">
                    <option value="auto">自动检测</option>
                    <option value="qa">问答模式</option>
                    <option value="code">代码生成</option>
                  </select>
                </div>

                <div class="control-group">
                  <label>检索数量：</label>
                  <input 
                    type="number" 
                    v-model.number="k" 
                    min="1" 
                    max="10" 
                    class="input"
                  />
                </div>

                <button 
                  class="btn btn-primary" 
                  @click="submitQuery"
                  :disabled="!query.trim() || loading"
                >
                  <span v-if="!loading">🔍 查询</span>
                  <span v-else>
                    <span class="loading"></span>
                    查询中...
                  </span>
                </button>
              </div>
            </div>
          </div>

          <!-- 查询结果 -->
          <div v-if="result" class="result-section card">
            <div class="result-header">
              <h3>📊 分析结果</h3>
              <div class="result-meta">
                <span class="meta-tag">模式: {{ result.mode }}</span>
                <span class="meta-tag">文档数: {{ result.retrieved_docs_count }}</span>
              </div>
            </div>
            <div class="result-content">
              <pre>{{ result.answer }}</pre>
            </div>
            <div class="result-actions">
              <button class="btn btn-secondary" @click="copyAnswer">
                {{ copied ? '已复制' : '复制结果' }}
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

          <!-- 索引管理 -->
          <div class="index-section card">
            <h3>⚙️ 索引管理</h3>
            <div class="index-actions">
              <button 
                class="btn btn-secondary" 
                @click="checkStatus"
                :disabled="loadingStatus"
              >
                <span v-if="!loadingStatus">📊 查看状态</span>
                <span v-else>
                  <span class="loading"></span>
                </span>
              </button>
              <button 
                class="btn btn-secondary" 
                @click="rebuildIndex"
                :disabled="rebuildingIndex"
              >
                <span v-if="!rebuildingIndex">🔄 重建索引</span>
                <span v-else>
                  <span class="loading"></span>
                  重建中...
                </span>
              </button>
            </div>

            <div v-if="indexStatus" class="index-status">
              <div class="status-item">
                <span class="status-label">索引已加载：</span>
                <span :class="indexStatus.index_loaded ? 'status-ok' : 'status-error'">
                  {{ indexStatus.index_loaded ? '✓ 是' : '✗ 否' }}
                </span>
              </div>
              <div class="status-item">
                <span class="status-label">索引目录：</span>
                <span class="status-value">{{ indexStatus.index_dir }}</span>
              </div>
              <div class="status-item">
                <span class="status-label">文档根目录：</span>
                <span class="status-value">{{ indexStatus.docs_root }}</span>
              </div>
              <div class="status-item">
                <span class="status-label">知识库目录：</span>
                <span class="status-value">{{ indexStatus.knowledge_dirs.join(', ') }}</span>
              </div>
              <div class="status-item">
                <span class="status-label">嵌入模型：</span>
                <span class="status-value">{{ indexStatus.embed_model }}</span>
              </div>
              <div class="status-item">
                <span class="status-label">生成模型：</span>
                <span class="status-value">{{ indexStatus.gen_model }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { documentApi } from '@/api'

const router = useRouter()

const query = ref('')
const mode = ref('auto')
const k = ref(3)
const loading = ref(false)
const result = ref(null)
const errorMessage = ref('')
const copied = ref(false)

const loadingStatus = ref(false)
const rebuildingIndex = ref(false)
const indexStatus = ref(null)

const goHome = () => {
  router.push('/')
}

const submitQuery = async () => {
  const q = query.value.trim()
  if (!q || loading.value) return

  loading.value = true
  errorMessage.value = ''
  result.value = null

  try {
    const response = await documentApi.query(q, mode.value, k.value)
    result.value = response
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '查询失败，请重试'
  } finally {
    loading.value = false
  }
}

const copyAnswer = async () => {
  if (!result.value || !result.value.answer) return
  
  try {
    await navigator.clipboard.writeText(result.value.answer)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    alert('复制失败，请手动复制')
  }
}

const checkStatus = async () => {
  loadingStatus.value = true
  try {
    const response = await documentApi.getStatus()
    indexStatus.value = response
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '获取状态失败'
  } finally {
    loadingStatus.value = false
  }
}

const rebuildIndex = async () => {
  if (!confirm('确定要重建索引吗？这将重新加载所有文档，可能需要一些时间。')) {
    return
  }

  rebuildingIndex.value = true
  errorMessage.value = ''

  try {
    const response = await documentApi.rebuildIndex()
    alert(`索引重建成功！文档块数量：${response.chunks_count}`)
    // 刷新状态
    await checkStatus()
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || error.message || '重建索引失败'
  } finally {
    rebuildingIndex.value = false
  }
}
</script>

<style scoped>
.document {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.document-header {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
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

.document-header h1 {
  font-size: 28px;
  font-weight: 600;
}

.document-main {
  flex: 1;
  padding: 40px 0;
  background: var(--bg-color);
}

.document-container {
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
  color: #3b82f6;
  font-weight: bold;
}

.query-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-controls {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-group label {
  font-weight: 500;
  white-space: nowrap;
}

.control-group .input {
  width: auto;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.result-meta {
  display: flex;
  gap: 8px;
}

.meta-tag {
  padding: 4px 12px;
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.result-content {
  background: var(--bg-color);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.result-content pre {
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-primary);
}

.result-actions {
  display: flex;
  justify-content: flex-end;
}

.index-actions {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.index-status {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.status-item {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.status-label {
  font-weight: 500;
  min-width: 100px;
  color: var(--text-secondary);
}

.status-value {
  color: var(--text-primary);
  word-break: break-all;
}

.status-ok {
  color: #16a34a;
  font-weight: 600;
}

.status-error {
  color: var(--danger-color);
  font-weight: 600;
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
  .form-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .control-group {
    flex-direction: column;
    align-items: stretch;
  }

  .control-group .input {
    width: 100%;
  }

  .result-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .status-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

