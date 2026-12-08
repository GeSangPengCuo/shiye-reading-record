const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const userId = req.user.id
  const { bookId } = req.query
  let sql = 'SELECT * FROM records WHERE user_id = ?'
  const params = [userId]
  if (bookId) {
    sql += ' AND book_id = ?'
    params.push(bookId)
  }
  sql += ' ORDER BY date DESC, id DESC'
  const rows = db.prepare(sql).all(...params)
  res.json({ code: 0, message: 'ok', data: rows })
})

router.post('/', (req, res) => {
  const userId = req.user.id
  const { bookId, pages = 0, minutes = 0, date, note = '' } = req.body || {}
  if (!bookId) {
    return res.json({ code: 1, message: '缺少 bookId', data: null })
  }
  const book = db.prepare('SELECT id FROM books WHERE id = ? AND user_id = ?').get(bookId, userId)
  if (!book) {
    return res.json({ code: 1, message: '书籍不存在或不属于当前用户', data: null })
  }
  const result = db.prepare(
    'INSERT INTO records (user_id, book_id, pages, minutes, date, note) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, bookId, pages, minutes, date, note)
  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(result.lastInsertRowid)
  res.json({ code: 0, message: 'ok', data: record })
})

router.put('/:id', (req, res) => {
  const record = db.prepare('SELECT * FROM records WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id)
  if (!record) {
    return res.json({ code: 1, message: '记录不存在', data: null })
  }
  const data = { ...record, ...req.body }
  db.prepare('UPDATE records SET pages=?, minutes=?, date=?, note=? WHERE id=? AND user_id=?')
    .run(data.pages, data.minutes, data.date, data.note, req.params.id, req.user.id)
  const updated = db.prepare('SELECT * FROM records WHERE id = ?').get(req.params.id)
  res.json({ code: 0, message: 'ok', data: updated })
})

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM records WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id)
  if (result.changes === 0) {
    return res.json({ code: 1, message: '记录不存在', data: null })
  }
  res.json({ code: 0, message: 'ok', data: null })
})

module.exports = router
