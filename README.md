# AI工具箱前端

基于 Vue 3 + Vite 构建的 AI 工具箱前端应用。

## 功能特性

### 🤖 AI智能对话
- 实时与AI助手对话
- 支持流式响应
- 智能问题回答

### 📅 课表解析转换
- 上传CSV课表文件
- AI自动解析课程信息
- 转换为标准ICS格式
- 支持导入到各类日历应用

### 🔮 塔罗牌占卜
- 基于AI的三张牌占卜
- 详细的正逆位解读
- 整体建议和指导

### 🔤 字体点阵生成
- HZK汉字和ASC ASCII字体提取
- 字符点阵可视化预览
- 生成C51格式字体数组代码
- 适用于嵌入式开发

### 📚 文档分析助手
- 基于向量数据库的智能检索
- 问答模式和代码生成模式
- 自动模式检测
- 支持流式输出

## 技术栈

- **Vue 3** - 渐进式JavaScript框架
- **Vite** - 下一代前端构建工具
- **Vue Router** - 官方路由管理器
- **Axios** - HTTP客户端

## 📚 文档导航

- [环境配置指南.md](./环境配置指南.md) - 完整的环境配置步骤（**首次使用必读**）
- [启动指南.md](./启动指南.md) - 详细的启动和运行说明
- 本 README - 项目概览和快速参考

## 快速开始

> ⚠️ **注意**：首次使用前，请确保已完成环境配置（Node.js、Python、Ollama）  
> 📖 查看 [环境配置指南.md](./环境配置指南.md)

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
ai_box_front/
├── src/
│   ├── api/            # API接口封装
│   ├── router/         # 路由配置
│   ├── views/          # 页面组件
│   │   ├── Home.vue           # 主页面
│   │   ├── AIChat.vue         # AI对话页面
│   │   ├── ScheduleConvert.vue # 课表转换页面
│   │   ├── Tarot.vue          # 塔罗牌占卜页面
│   │   ├── Font.vue           # 字体处理页面
│   │   └── Document.vue       # 文档分析页面
│   ├── App.vue         # 根组件
│   ├── main.js         # 入口文件
│   └── style.css       # 全局样式
├── index.html          # HTML模板
├── vite.config.js      # Vite配置
└── package.json        # 项目配置
```

## API接口

### AI对话
- `POST /api/ai/ask` - 发送问题

### 课表转换
- `POST /api/schedule/convert` - 转换CSV为ICS
- `POST /api/schedule/parse` - 预览解析结果

### 塔罗牌占卜
- `POST /api/tarot/divine` - 塔罗牌占卜

### 字体处理
- `GET /api/font/supported` - 获取支持的字体列表
- `POST /api/font/generate` - 生成C51代码
- `POST /api/font/preview` - 预览字符点阵

### 文档分析
- `POST /api/document/query` - 查询文档
- `POST /api/document/query/stream` - 流式查询文档
- `POST /api/document/rebuild-index` - 重建索引
- `GET /api/document/status` - 获取索引状态

## 使用说明

### AI对话
1. 点击主页的"AI智能对话"卡片
2. 在输入框输入问题
3. 按Enter或点击发送按钮
4. 查看AI回答

### 课表转换
1. 点击主页的"课表解析转换"卡片
2. 上传CSV格式的课表文件
3. （可选）选择学期开始日期
4. 点击"开始转换"生成ICS文件
5. 点击"下载ICS文件"保存
6. 导入到你的日历应用

### 塔罗牌占卜
1. 点击主页的"塔罗牌占卜"卡片
2. 在输入框输入你的问题
3. 点击"开始占卜"按钮
4. 查看三张牌及其详细解读
5. 阅读整体解读和建议

### 字体点阵生成
1. 点击主页的"字体点阵生成"卡片
2. 在"字符预览"区域输入字符预览点阵效果
3. 在"生成C51代码"区域输入文本
4. 选择字体类型、大小和排列方式
5. 点击"生成代码"获取C51格式代码

### 文档分析助手
1. 点击主页的"文档分析助手"卡片
2. 在输入框输入问题或功能描述
3. 选择查询模式（自动/问答/代码生成）
4. 点击"查询"获取分析结果
5. 可以使用"索引管理"功能查看和重建索引

## 后端服务

确保后端服务运行在 http://localhost:8000

参考后端项目：`ai_box_v0.1`

## 开发说明

### 代理配置

开发环境下，Vite会自动将 `/api` 请求代理到后端服务器 `http://localhost:8000`

配置文件：`vite.config.js`

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true
  }
}
```

## License

MIT

