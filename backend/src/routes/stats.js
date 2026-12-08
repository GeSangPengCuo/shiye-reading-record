const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const userId = req.user.id
  const totalBooks = db.prepare('SELECT COUNT(*) AS c FROM books WHERE user_id = ?').get(userId).c
  const totalRecords = db.prepare('SELECT COUNT(*) AS c FROM records WHERE user_id = ?').get(userId).c

  // 按本地时区取当月前缀，避免 UTC 跨月误差
  const now = new Date()
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const monthMinutes = db
    .prepare('SELECT COALESCE(SUM(minutes), 0) AS s FROM records WHERE user_id = ? AND date LIKE ?')
    .get(userId, monthPrefix + '%').s

  const categoryRows = db
    .prepare('SELECT category, COUNT(*) AS c FROM books WHERE user_id = ? GROUP BY category')
    .all(userId)
  const reading = db.prepare("SELECT COUNT(*) AS c FROM books WHERE user_id = ? AND status = 'reading'").get(userId).c
  const done = db.prepare("SELECT COUNT(*) AS c FROM books WHERE user_id = ? AND status = 'done'").get(userId).c

  res.json({
    code: 0,
    message: 'ok',
    data: { totalBooks, totalRecords, monthMinutes, categoryRatio: categoryRows, reading, done }
  })
})

module.exports = router
