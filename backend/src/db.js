const { DatabaseSync } = require('node:sqlite')
const path = require('path')
const fs = require('fs')

const dataDir = path.join(__dirname, '..', 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const DB_FILE = process.env.DB_PATH || path.join(dataDir, 'reading.db')
const db = new DatabaseSync(DB_FILE)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nickname TEXT,
    avatar TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT,
    category TEXT,
    cover TEXT,
    status TEXT DEFAULT 'reading',
    rating REAL DEFAULT 0,
    tags TEXT,
    summary TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    book_id INTEGER NOT NULL,
    pages INTEGER DEFAULT 0,
    minutes INTEGER DEFAULT 0,
    date TEXT,
    note TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`)

const count = db.prepare('SELECT COUNT(*) AS c FROM books').get().c
if (count === 0) {
  const insert = db.prepare('INSERT INTO books (title, author, category, cover, status, rating, tags, summary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
  insert.run('小王子', '安托万·圣埃克苏佩里', '文学', '', 'reading', 9.0, '童话,哲学', '一本写给大人的童话，讲述小王子在星际间的旅行，以及对爱与责任的思考。')
  insert.run('围城', '钱锺书', '文学', '', 'done', 8.8, '小说,经典', '以方鸿渐的婚姻与人生，写尽知识分子的困境与无奈。')
  insert.run('人类简史', '尤瓦尔·赫拉利', '历史', '', 'want', 8.9, '历史,科普', '从认知革命到科学革命，重新审视人类如何走到今天。')
}

module.exports = db