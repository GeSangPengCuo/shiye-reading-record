-- 001_user_id.sql
-- 拾页阅读记录：books / records 增加用户隔离字段。
-- 说明：服务启动时 db.js 会自动执行等价迁移（ADD COLUMN + 回填 + 索引），
--       本文件用于服务器手动备份/排查，可重复执行前请先备份数据库。
-- 执行前：cp ~/reading-record/backend/data/reading.db ~/reading-record/backup-before-userid-$(date +%F-%H%M).db

-- 1. 加列（SQLite 不支持 IF NOT EXISTS 加列，重复执行会报 duplicate column，可忽略）
ALTER TABLE books ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1;
ALTER TABLE records ADD COLUMN user_id INTEGER NOT NULL DEFAULT 1;

-- 2. 若最早注册用户不是 id=1，把历史数据回填给最早用户
-- UPDATE books SET user_id = (SELECT MIN(id) FROM users) WHERE user_id = 1 AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);
-- UPDATE records SET user_id = (SELECT MIN(id) FROM users) WHERE user_id = 1 AND NOT EXISTS (SELECT 1 FROM users WHERE id = 1);

-- 3. 索引
CREATE INDEX IF NOT EXISTS idx_books_user ON books(user_id);
CREATE INDEX IF NOT EXISTS idx_records_user ON records(user_id);
CREATE INDEX IF NOT EXISTS idx_records_book ON records(book_id);

-- 4. 校验：两个用户的数据应各自独立
-- SELECT user_id, COUNT(*) FROM books GROUP BY user_id;
-- SELECT user_id, COUNT(*) FROM records GROUP BY user_id;
