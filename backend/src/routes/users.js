const express = require('express')
const auth = require('../auth')
const db = require('../db')

const router = express.Router()

// 新用户注册后写入三本示例书，便于首次打开就有数据
function seedBooksForUser(userId) {
  const insert = db.prepare(
    'INSERT INTO books (user_id, title, author, category, cover, status, rating, tags, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  )
  const samples = [
    ['小王子', '安托万·圣埃克苏佩里', '文学', '', 'reading', 9.0, '童话,哲学', '一本写给大人的童话，讲述小王子在星际间的旅行，以及对爱与责任的思考。'],
    ['围城', '钱锺书', '文学', '', 'done', 8.8, '小说,经典', '以方鸿渐的婚姻与人生，写尽知识分子的困境与无奈。'],
    ['人类简史', '尤瓦尔·赫拉利', '历史', '', 'want', 8.9, '历史,科普', '从认知革命到科学革命，重新审视人类如何走到今天。']
  ]
  for (const s of samples) insert.run(userId, ...s)
}

router.post('/register', (req, res) => {
  const { username, password, nickname, avatar } = req.body || {}
  if (!username || !password) {
    return res.json({ code: 1, message: '账号和密码不能为空', data: null })
  }
  try {
    const user = auth.register(username, password, nickname, avatar)
    seedBooksForUser(user.id)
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