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
    user_id INTEGER NOT NULL DEFAULT 1,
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
    user_id INTEGER NOT NULL DEFAULT 1,
    book_id INTEGER NOT NULL,
    pages INTEGER DEFAULT 0,
    minutes INTEGER DEFAULT 0,
    date TEXT,
    note TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`)

// 旧库平滑迁移：补齐 user_id 列、回填到最早注册用户、建索引
function ensureColumn(table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all()
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`)
  }
}

ensureColumn('books', 'user_id', 'user_id INTEGER NOT NULL DEFAULT 1')
ensureColumn('records', 'user_id', 'user_id INTEGER NOT NULL DEFAULT 1')

const firstUser = db.prepare('SELECT MIN(id) AS id FROM users').get()
if (firstUser && firstUser.id !== 1) {
  db.prepare('UPDATE books SET user_id = ? WHERE user_id = 1').run(firstUser.id)
  db.prepare('UPDATE records SET user_id = ? WHERE user_id = 1').run(firstUser.id)
}

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_books_user ON books(user_id);
  CREATE INDEX IF NOT EXISTS idx_records_user ON records(user_id);
  CREATE INDEX IF NOT EXISTS idx_records_book ON records(book_id);
`)

// 示例书统一在新用户注册时写入（见 routes/users.js）；
// 旧库已有数据通过上面的 user_id 回填保留，不在启动时重复播种。

module.exports = db
