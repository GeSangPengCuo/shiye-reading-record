// 后端请求封装：本地/后端数据源可切换
// 部署时通过 VITE_API_BASE 注入实际地址（如 https://your-domain/api）；
// 也可在 App「我的」页切换数据源，或用 uni.setStorageSync('apiBaseUrl', ...) 覆盖。
const DEFAULT_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE) ||
  'http://localhost:3000/api'

function getBaseUrl() {
  return uni.getStorageSync('apiBaseUrl') || DEFAULT_BASE_URL
}

function isApiEnabled() {
  // 默认开启后端：手机 App 与网页共用同一套云端数据
  const val = uni.getStorageSync('useApi')
  if (val === '' || val === null || val === undefined) {
    return true
  }
  return val === true
}

function setApiEnabled(enabled) {
  uni.setStorageSync('useApi', enabled)
}

function getToken() {
  return uni.getStorageSync('token') || ''
}

function handleUnauthorized() {
  // 清除失效登录态，避免后续请求持续 401
  uni.removeStorageSync('token')
  uni.removeStorageSync('user')
  const pages = getCurrentPages()
  const current = pages.length ? pages[pages.length - 1].route : ''
  if (current !== 'pages/login/login') {
    uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
    setTimeout(() => {
      uni.navigateTo({ url: '/pages/login/login' })
    }, 600)
  }
}

function request(options) {
  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' }
    const token = getToken()
    if (token) {
      header.Authorization = 'Bearer ' + token
    }
    uni.request({
      url: getBaseUrl() + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header,
      success: (res) => {
        if (res.statusCode === 401) {
          handleUnauthorized()
          reject(res.data || { message: '未登录或登录已过期' })
          return
        }
        if (res.data && res.data.code === 0) {
          resolve(res.data.data)
        } else {
          reject(res.data || { message: '请求失败' })
        }
      },
      fail: (err) => reject(err)
    })
  })
}

export default { request, isApiEnabled, setApiEnabled, getBaseUrl, getToken, DEFAULT_BASE_URL }
