// 本地存储封装：统一处理空值与类型
function get(key, def = null) {
  const value = uni.getStorageSync(key)
  if (value === '' || value === null || value === undefined) {
    return def
  }
  return value
}

function set(key, value) {
  uni.setStorageSync(key, value)
}

function remove(key) {
  uni.removeStorageSync(key)
}

export default { get, set, remove }
