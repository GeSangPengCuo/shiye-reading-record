import storage from './storage.js'
import request from './request.js'

function getLocalUsers() {
  return storage.get('users', [])
}

async function register(username, password, avatar) {
  if (request.isApiEnabled()) {
    try {
      const user = await request.request({ url: '/users/register', method: 'POST', data: { username, password, avatar } })
      return { ok: true, user }
    } catch (err) {
      return { ok: false, message: (err && err.message) || '注册失败' }
    }
  }
  const users = getLocalUsers()
  if (!username || !password) {
    return { ok: false, message: '账号和密码不能为空' }
  }
  if (users.some((u) => u.username === username)) {
    return { ok: false, message: '账号已存在' }
  }
  const user = { id: Date.now(), username, password, nickname: username, avatar: avatar || '' }
  users.push(user)
  storage.set('users', users)
  return { ok: true, user }
}

async function login(username, password) {
  if (request.isApiEnabled()) {
    try {
      const data = await request.request({ url: '/users/login', method: 'POST', data: { username, password } })
      return { ok: true, user: data.user, token: data.token }
    } catch (err) {
      return { ok: false, message: '账号或密码错误' }
    }
  }
  const users = getLocalUsers()
  const user = users.find((u) => u.username === username && u.password === password)
  if (!user) {
    return { ok: false, message: '账号或密码错误' }
  }
  return { ok: true, user }
}

export default { register, login }
