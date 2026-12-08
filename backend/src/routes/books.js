const express = require('express')
const db = require('../db')

const router = express.Router()

function rowToBook(row) {
  return { ...row, tags: row.tags ? row.tags.split(',') : [] }
}

router.get('/', (req, res) => {
  const userId = req.user.id
  const { keyword = '', status = '' } = req.query
  let sql = 'SELECT * FROM books WHERE user_id = ?'
  const params = [userId]
  if (status) {
    sql += ' AND status = ?'
    params.push(status)
  }
  if (keyword) {
    sql += ' AND (title LIKE ? OR author LIKE ?)'
    params.push('%' + keyword + '%', '%' + keyword + '%')
  }
  sql += ' ORDER BY id DESC'
  const rows = db.prepare(sql).all(...params)
  res.json({ code: 0, message: 'ok', data: rows.map(rowToBook) })
})

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM books WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id)
  if (!row) {
    return res.json({ code: 1, message: '书籍不存在', data: null })
  }
  res.json({ code: 0, message: 'ok', data: rowToBook(row) })
})

router.post('/', (req, res) => {
  const { title, author = '', category = '', cover = '', status = 'reading', rating = 0, tags = [], summary = '' } = req.body || {}
  if (!title) {
    return res.json({ code: 1, message: '书名不能为空', data: null })
  }
  const result = db.prepare(
    'INSERT INTO books (user_id, title, author, category, cover, status, rating, tags, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, title, author, category, cover, status, rating, tags.join(','), summary)
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid)
  res.json({ code: 0, message: 'ok', data: rowToBook(book) })
})

router.put('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id)
  if (!book) {
    return res.json({ code: 1, message: '书籍不存在', data: null })
  }
  const data = { ...book, ...req.body }
  db.prepare('UPDATE books SET title=?, author=?, category=?, cover=?, status=?, rating=?, tags=?, summary=? WHERE id=? AND user_id=?')
    .run(data.title, data.author, data.category, data.cover, data.status, data.rating, Array.isArray(data.tags) ? data.tags.join(',') : data.tags, data.summary, req.params.id, req.user.id)
  const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id)
  res.json({ code: 0, message: 'ok', data: rowToBook(updated) })
})

router.delete('/:id', (req, res) => {
  const book = db.prepare('SELECT id FROM books WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id)
  if (!book) {
    return res.json({ code: 1, message: '书籍不存在', data: null })
  }
  db.prepare('DELETE FROM books WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id)
  db.prepare('DELETE FROM records WHERE book_id = ? AND user_id = ?').run(req.params.id, req.user.id)
  res.json({ code: 0, message: 'ok', data: null })
})

module.exports = router
