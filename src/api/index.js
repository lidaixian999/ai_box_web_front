import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000 // 60秒超时
})

// AI对话API
export const aiApi = {
  ask: async (question) => {
    const response = await api.post('/ai/ask', { question })
    return response.data
  }
}

// 课表转换API
export const scheduleApi = {
  convert: async (file, semesterStart = null) => {
    const formData = new FormData()
    formData.append('file', file)
    if (semesterStart) {
      formData.append('semester_start', semesterStart)
    }
    const response = await api.post('/schedule/convert', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      responseType: 'blob'
    })
    return response.data
  },
  
  parse: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/schedule/parse', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  }
}

// 塔罗牌API
export const tarotApi = {
  divine: async (question) => {
    const response = await api.post('/tarot/divine', { question })
    return response.data
  }
}

// 字体处理API
export const fontApi = {
  getSupportedFonts: async () => {
    const response = await api.get('/font/supported')
    return response.data
  },
  
  generate: async (text, fontType, fontSize, arrangement = 'horizontal', mode = 'vertical_upper', invert = false, arrayName = '') => {
    const response = await api.post('/font/generate', {
      text,
      font_type: fontType,
      font_size: fontSize,
      arrangement,
      mode,
      invert,
      array_name: arrayName
    })
    return response.data
  },
  
  preview: async (character, fontType, fontSize) => {
    const response = await api.post('/font/preview', {
      character,
      font_type: fontType,
      font_size: fontSize
    })
    return response.data
  }
}

// 文档分析API
export const documentApi = {
  query: async (query, mode = 'auto', k = 3) => {
    const response = await api.post('/document/query', { query, mode, k })
    return response.data
  },
  
  queryStream: async (query, mode = 'auto', k = 3) => {
    const response = await api.post('/document/query/stream', { query, mode, k }, {
      responseType: 'stream'
    })
    return response.data
  },
  
  rebuildIndex: async () => {
    const response = await api.post('/document/rebuild-index')
    return response.data
  },
  
  getStatus: async () => {
    const response = await api.get('/document/status')
    return response.data
  }
}

export default api

