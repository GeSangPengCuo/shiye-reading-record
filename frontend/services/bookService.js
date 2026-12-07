import storage from './storage.js'
import request from './request.js'

const SEED_BOOKS = [
  { id: 1, title: '小王子', author: '安托万·圣埃克苏佩里', category: '文学', cover: '', status: 'reading', rating: 9.0, tags: ['童话', '哲学'], summary: '一本写给大人的童话，讲述小王子在星际间的旅行，以及对爱与责任的思考。' },
  { id: 2, title: '围城', author: '钱锺书', category: '文学', cover: '', status: 'done', rating: 8.8, tags: ['小说', '经典'], summary: '以方鸿渐的婚姻与人生，写尽知识分子的困境与无奈。' },
  { id: 3, title: '人类简史', author: '尤瓦尔·赫拉利', category: '历史', cover: '', status: 'want', rating: 8.9, tags: ['历史', '科普'], summary: '从认知革命到科学革命，重新审视人类如何走到今天。' }
]

function getLocalBooks() {
  const books = storage.get('books')
  if (!books) {
    storage.set('books', SEED_BOOKS)
    return [...SEED_BOOKS]
  }
  return books
}

function saveBooks(books) {
  storage.set('books', books)
}

async function getBooks() {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/books' })
    } catch (err) {
      console.error('后端书籍列表失败，回退本地数据', err)
    }
  }
  return getLocalBooks()
}

async function getBookById(id) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/books/' + id })
    } catch (err) {
      console.error('后端书籍详情失败，回退本地数据', err)
    }
  }
  return getLocalBooks().find((book) => String(book.id) === String(id))
}

async function addBook(book) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/books', method: 'POST', data: book })
    } catch (err) {
      console.error('后端新增书籍失败，回退本地数据', err)
    }
  }
  const books = getLocalBooks()
  book.id = Date.now()
  books.unshift(book)
  saveBooks(books)
  return book
}

async function updateBook(id, data) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/books/' + id, method: 'PUT', data })
    } catch (err) {
      console.error('后端更新书籍失败，回退本地数据', err)
    }
  }
  const books = getLocalBooks()
  const index = books.findIndex((book) => String(book.id) === String(id))
  if (index >= 0) {
    books[index] = { ...books[index], ...data }
    saveBooks(books)
  }
}

async function deleteBook(id) {
  if (request.isApiEnabled()) {
    try {
      return await request.request({ url: '/books/' + id, method: 'DELETE' })
    } catch (err) {
      console.error('后端删除书籍失败，回退本地数据', err)
    }
  }
  const books = getLocalBooks().filter((book) => String(book.id) !== String(id))
  saveBooks(books)
}

export default { getBooks, getBookById, addBook, updateBook, deleteBook }
