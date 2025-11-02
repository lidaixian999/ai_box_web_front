import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import AIChat from '@/views/AIChat.vue'
import ScheduleConvert from '@/views/ScheduleConvert.vue'
import Tarot from '@/views/Tarot.vue'
import Font from '@/views/Font.vue'
import Document from '@/views/Document.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/ai-chat',
    name: 'AIChat',
    component: AIChat
  },
  {
    path: '/schedule',
    name: 'ScheduleConvert',
    component: ScheduleConvert
  },
  {
    path: '/tarot',
    name: 'Tarot',
    component: Tarot
  },
  {
    path: '/font',
    name: 'Font',
    component: Font
  },
  {
    path: '/document',
    name: 'Document',
    component: Document
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

