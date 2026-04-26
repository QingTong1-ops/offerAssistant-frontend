import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import 'iconify-icon'

const app = createApp(App)

app.use(router)
app.mount('#app')