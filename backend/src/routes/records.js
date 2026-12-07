const express = require('express')
const db = require('../db')

const router = express.Router()

router.get('/', (req, res) => {
  const { bookId } = req.query
  let sql = 'SELECT * FROM records'
  const params = []
  if (bookId) {
    sql += ' WHERE book_id = ?'
    params.push(bookId)
  }
  sql += ' ORDER BY date DESC'
  const rows = db.prepare(sql).all(...params)
  res.json({ code: 0, message: 'ok', data: rows })
})

router.post('/', (req, res) => {
  const { bookId, pages = 0, minutes = 0, date, note = '' } = req.body || {}
  if (!bookId) {
    return res.json({ code: 1, message: '缺少 bookId', data: null })
  }
  const result = db.prepare('INSERT INTO records (book_id, pages, minutes, date, note) VALUES (?, ?, ?, ?, ?)').run(bookId, pages, minutes, date, note)
  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(result.lastInsertRowid)
  res.json({ code: 0, message: 'ok', data: record })
})

router.put('/:id', (req, res) => {
  const record = db.prepare('SELECT * FROM records WHERE id = ?').get(req.params.id)
  if (!record) {
    return res.json({ code: 1, message: '记录不存在', data: null })
  }
  const data = { ...record, ...req.body }
  db.prepare('UPDATE records SET pages=?, minutes=?, date=?, note=? WHERE id=?').run(data.pages, data.minutes, data.date, data.note, req.params.id)
  const updated = db.prepare('SELECT * FROM records WHERE id = ?').get(req.params.id)
  res.json({ code: 0, message: 'ok', data: updated })
})

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM records WHERE id = ?').run(req.params.id)
  res.json({ code: 0, message: 'ok', data: null })
})

module.exports = router