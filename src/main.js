import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import { Icon } from '@iconify/vue'
import 'iconify-icon'

const app = createApp(App)

// 全局注册 Iconify 组件（Vue 组件用法 <Icon icon="..." />）
app.component('Icon', Icon)

app.use(createPinia())
app.use(router)
app.mount('#app')
