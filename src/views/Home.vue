<template>
  <div class="home">
    <header class="header">
      <div class="container">
        <h1 class="title">🤖 AI工具箱</h1>
        <p class="subtitle">基于Ollama的智能工具集合</p>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="tools-grid">
          <!-- AI对话工具卡片 -->
          <div class="tool-card card" @click="navigateToChat">
            <div class="tool-icon">💬</div>
            <h3 class="tool-title">AI智能对话</h3>
            <p class="tool-desc">与AI助手进行对话交流，获取智能回答和建议</p>
            <div class="tool-features">
              <span class="feature-tag">实时对话</span>
              <span class="feature-tag">智能回答</span>
            </div>
          </div>

          <!-- 课表解析工具卡片 -->
          <div class="tool-card card" @click="navigateToSchedule">
            <div class="tool-icon">📅</div>
            <h3 class="tool-title">课表解析转换</h3>
            <p class="tool-desc">将CSV课表文件转换为标准ICS日历格式</p>
            <div class="tool-features">
              <span class="feature-tag">AI解析</span>
              <span class="feature-tag">一键导入</span>
            </div>
          </div>

          <!-- 塔罗牌工具卡片 -->
          <div class="tool-card card" @click="navigateToTarot">
            <div class="tool-icon">🔮</div>
            <h3 class="tool-title">塔罗牌占卜</h3>
            <p class="tool-desc">基于AI的三张牌塔罗占卜解读</p>
            <div class="tool-features">
              <span class="feature-tag">三张牌</span>
              <span class="feature-tag">详细解读</span>
            </div>
          </div>

          <!-- 字体处理工具卡片 -->
          <div class="tool-card card" @click="navigateToFont">
            <div class="tool-icon">🔤</div>
            <h3 class="tool-title">字体点阵生成</h3>
            <p class="tool-desc">提取字体点阵生成C51代码</p>
            <div class="tool-features">
              <span class="feature-tag">点阵提取</span>
              <span class="feature-tag">代码生成</span>
            </div>
          </div>

          <!-- 文档分析工具卡片 -->
          <div class="tool-card card" @click="navigateToDocument">
            <div class="tool-icon">📚</div>
            <h3 class="tool-title">文档分析助手</h3>
            <p class="tool-desc">基于向量数据库的智能文档分析</p>
            <div class="tool-features">
              <span class="feature-tag">智能检索</span>
              <span class="feature-tag">代码生成</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <footer class="footer">
      <div class="container">
        <p>© 2024 AI工具箱 | 基于 Ollama & Vue3</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const navigateToChat = () => {
  router.push('/ai-chat')
}

const navigateToSchedule = () => {
  router.push('/schedule')
}

const navigateToTarot = () => {
  router.push('/tarot')
}

const navigateToFont = () => {
  router.push('/font')
}

const navigateToDocument = () => {
  router.push('/document')
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 0;
  text-align: center;
}

.title {
  font-size: 48px;
  font-weight: 700;
  margin-bottom: 12px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.subtitle {
  font-size: 18px;
  opacity: 0.9;
}

.main {
  flex: 1;
  padding: 60px 0;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
  margin-top: 20px;
}

.tool-card {
  text-align: center;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.tool-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.tool-card:hover::before {
  left: 100%;
}

.coming-soon {
  opacity: 0.6;
  cursor: not-allowed;
}

.tool-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.tool-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.tool-desc {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 20px;
  line-height: 1.8;
}

.tool-features {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.feature-tag {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(79, 70, 229, 0.1);
  color: var(--primary-color);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.footer {
  background: var(--card-bg);
  border-top: 1px solid var(--border-color);
  padding: 30px 0;
  text-align: center;
  color: var(--text-secondary);
  margin-top: auto;
}

@media (max-width: 768px) {
  .title {
    font-size: 36px;
  }
  
  .tools-grid {
    grid-template-columns: 1fr;
  }
}
</style>

