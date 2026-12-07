import { reactive } from 'vue'

// 全局轻量状态：用户登录态、主题偏好与底部导航选中项
const state = reactive({
  user: null,
  themeKey: 'warm',
  selectedTab: 0,
  initialized: false
})

function init() {
  state.user = uni.getStorageSync('user') || null
  state.themeKey = uni.getStorageSync('themeKey') || 'warm'
  state.selectedTab = uni.getStorageSync('selectedTab') || 0
  state.initialized = true
}

function setUser(user) {
  state.user = user
  uni.setStorageSync('user', user)
}

function logout() {
  state.user = null
  uni.removeStorageSync('user')
}

function setTheme(key) {
  state.themeKey = key
  uni.setStorageSync('themeKey', key)
}

function setSelectedTab(index) {
  state.selectedTab = index
  uni.setStorageSync('selectedTab', index)
}

export default { state, init, setUser, logout, setTheme, setSelectedTab }