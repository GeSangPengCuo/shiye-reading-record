import App from './App.vue'
import { createSSRApp } from 'vue'
import store from './store/index.js'

export function createApp() {
  const app = createSSRApp(App)
  // 全局注入主题类名，所有页面可直接使用 themeClass
  app.mixin({
    computed: {
      themeClass() {
        return 'theme-' + store.state.themeKey
      }
    }
  })
  return { app }
}
