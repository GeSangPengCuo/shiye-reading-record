import { reactive } from 'vue'

// 全局轻量状态：用户登录态、主题偏好与底部导航选中项
const state = reactive({
  user: null,
  token: '',
  themeKey: 'warm',
  selectedTab: 0,
  initialized: false
})

function init() {
  state.user = uni.getStorageSync('user') || null
  state.token = uni.getStorageSync('token') || ''
  state.themeKey = uni.getStorageSync('themeKey') || 'warm'
  state.selectedTab = uni.getStorageSync('selectedTab') || 0
  state.initialized = true
}

function setUser(user, token) {
  state.user = user
  uni.setStorageSync('user', user)
  if (token) {
    state.token = token
    uni.setStorageSync('token', token)
  }
}

function setToken(token) {
  state.token = token || ''
  if (token) {
    uni.setStorageSync('token', token)
  } else {
    uni.removeStorageSync('token')
  }
}

function logout() {
  state.user = null
  state.token = ''
  uni.removeStorageSync('user')
  uni.removeStorageSync('token')
}

function setTheme(key) {
  state.themeKey = key
  uni.setStorageSync('themeKey', key)
}

function setSelectedTab(index) {
  state.selectedTab = index
  uni.setStorageSync('selectedTab', index)
}

export default { state, init, setUser, setToken, logout, setTheme, setSelectedTab }
