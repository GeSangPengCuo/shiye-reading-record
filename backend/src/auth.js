const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('./db')

const SECRET = process.env.JWT_SECRET || 'reading-record-dev-secret'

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

module.exports = { register, login, signToken, verify }