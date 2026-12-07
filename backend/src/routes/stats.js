const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const totalBooks = db.prepare('SELECT COUNT(*) AS c FROM books').get().c
  const totalRecords = db.prepare('SELECT COUNT(*) AS c FROM records').get().c
  const monthPrefix = new Date().toISOString().slice(0, 7)
  const monthMinutes = db.prepare('SELECT COALESCE(SUM(minutes), 0) AS s FROM records WHERE date LIKE ?').get(monthPrefix + '%').s
  const categoryRows = db.prepare('SELECT category, COUNT(*) AS c FROM books GROUP BY category').all()
  const reading = db.prepare("SELECT COUNT(*) AS c FROM books WHERE status = 'reading'").get().c
  const done = db.prepare("SELECT COUNT(*) AS c FROM books WHERE status = 'done'").get().c
  res.json({
    code: 0,
    message: 'ok',
    data: { totalBooks, totalRecords, monthMinutes, categoryRatio: categoryRows, reading, done }
  })
})

module.exports = router