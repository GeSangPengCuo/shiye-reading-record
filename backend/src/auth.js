const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('./db')

const SECRET = process.env.JWT_SECRET || 'reading-record-dev-secret'
if (!process.env.JWT_SECRET) {
  console.warn('[security] 未设置 JWT_SECRET，正在使用开发默认值；生产环境必须通过环境变量配置随机密钥')
}

function register(username, password, nickname, avatar) {
  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db.prepare('INSERT INTO users (username, password_hash, nickname, avatar) VALUES (?, ?, ?, ?)').run(username, passwordHash, nickname || username, avatar || '')
  return { id: Number(result.lastInsertRowid), username, nickname: nickname || username, avatar: avatar || '' }
}

function login(username, password) {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user) return null
  if (!bcrypt.compareSync(password, user.password_hash)) return null
  return { id: user.id, username: user.username, nickname: user.nickname, avatar: user.avatar }
}

function signToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '7d' })
}

function verify(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    return res.status(401).json({ code: 1, message: '未登录', data: null })
  }
  try {
    req.user = jwt.verify(token, SECRET)
    next()
  } catch (err) {
    return res.status(401).json({ code: 1, message: '登录已过期', data: null })
  }
}

// 过渡期可选鉴权：
// - 无 token（旧版 App/网页未带 Authorization）：按演示用户 id=1 处理，保证线上不中断；
// - 带了 token 但无效/过期：仍返回 401，便于前端跳登录；
// - 新版前端持久化并携带 token 后，可把业务路由切回 verify 强制鉴权。
function optionalVerify(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) {
    req.user = { id: 1, username: 'demo' }
    return next()
  }
  try {
    req.user = jwt.verify(token, SECRET)
    next()
  } catch (err) {
    return res.status(401).json({ code: 1, message: '登录已过期', data: null })
  }
}

module.exports = { register, login, signToken, verify, optionalVerify }