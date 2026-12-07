import storage from './storage.js'
import request from './request.js'

const SEED_RECORDS = [
  { id: 101, bookId: 1, pages: 24, minutes: 30, date: '2026-12-04', note: '玫瑰与狐狸的章节很动人。' },
  { id: 102, bookId: 1, pages: 30, minutes: 40, date: '2026-12-01', note: '开始进入星球旅行。' }
]

// 后端返回的是 book_id（下划线），前端统一成 bookId，避免列表被过滤成空
function normalizeRecord(row) {
  if (!row) return row
  return { ...row, bookId: row.bookId != null ? row.bookId : row.book_id }
}

function getLocalAll() {
  return storage.get('records') || [...SEED_RECORDS]
}

async function getRecords(bookId) {
  if (request.isApiEnabled()) {
    try {
      const list = await request.request({ url: '/records?bookId=' + bookId })
      return list.map(normalizeRecord)
    } catch (err) {
      console.error('后端记录查询失败，回退本地数据', err)
    }
  }
  return getLocalAll()
    .map(normalizeRecord)
    .filter((record) => String(record.bookId) === String(bookId))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

async function addRecord(record) {
  if (request.isApiEnabled()) {
    try {
      const created = await request.request({ url: '/records', method: 'POST', data: record })
      return normalizeRecord(created)
    } catch (err) {
      console.error('后端新增记录失败，回退本地数据', err)
    }
  }
  const records = getLocalAll()
  record.id = Date.now()
  records.unshift(record)
  storage.set('records', records)
  return record
}

async function updateRecord(id, data) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/records/' + id, method: 'PUT', data })
    } catch (err) {
      console.error('后端更新记录失败，回退本地数据', err)
    }
  }
  const records = getLocalAll()
  const index = records.findIndex((record) => String(record.id) === String(id))
  if (index >= 0) {
    records[index] = { ...records[index], ...data }
    storage.set('records', records)
  }
}

async function deleteRecord(id) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/records/' + id, method: 'DELETE' })
    } catch (err) {
      console.error('后端删除记录失败，回退本地数据', err)
    }
  }
  const records = getLocalAll().filter((record) => String(record.id) !== String(id))
  storage.set('records', records)
}

async function getAllRecords() {
  if (request.isApiEnabled()) {
    try {
      const list = await request.request({ url: '/records' })
      return list.map(normalizeRecord)
    } catch (err) {
      console.error('后端全部记录失败，回退本地数据', err)
    }
  }
  return getLocalAll().map(normalizeRecord)
}

export default { getRecords, addRecord, updateRecord, deleteRecord, getAllRecords }