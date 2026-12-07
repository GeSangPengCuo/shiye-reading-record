// 后端请求封装：本地/后端数据源可切换
// 后端地址：本地开发默认 localhost，真机/部署时改成你的服务器地址
const DEFAULT_BASE_URL = 'http://localhost:3000/api'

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

function request(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: getBaseUrl() + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: { 'Content-Type': 'application/json' },
      success: (res) => {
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

export default { request, isApiEnabled, setApiEnabled, getBaseUrl, DEFAULT_BASE_URL }