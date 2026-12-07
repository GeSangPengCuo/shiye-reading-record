const express = require('express')
const auth = require('../auth')

const router = express.Router()

router.post('/register', (req, res) => {
  const { username, password, nickname, avatar } = req.body || {}
  if (!username || !password) {
    return res.json({ code: 1, message: '账号和密码不能为空', data: null })
  }
  try {
    const user = auth.register(username, password, nickname, avatar)
    res.json({ code: 0, message: 'ok', data: user })
  } catch (err) {
    res.json({ code: 1, message: '账号已存在', data: null })
  }
})

router.post('/login', (req, res) => {
  const { username, password } = req.body || {}
  const user = auth.login(username || '', password || '')
  if (!user) {
    return res.json({ code: 1, message: '账号或密码错误', data: null })
  }
  const token = auth.signToken(user)
  res.json({ code: 0, message: 'ok', data: { token, user } })
})

router.get('/me', auth.verify, (req, res) => {
  res.json({ code: 0, message: 'ok', data: req.user })
})

module.exports = router