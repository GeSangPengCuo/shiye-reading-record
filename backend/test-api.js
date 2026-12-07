// 后端冒烟测试：覆盖正常与异常场景
const BASE = 'http://localhost:3000/api'

let pass = 0
let fail = 0

function ok(name, cond, extra = '') {
  if (cond) {
    pass += 1
    console.log('PASS  ' + name + (extra ? '  ' + extra : ''))
  } else {
    fail += 1
    console.log('FAIL  ' + name + (extra ? '  ' + extra : ''))
  }
}

async function json(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  })
  return res.json()
}

async function main() {
  const health = await json('GET', '/health')
  ok('健康检查', health.code === 0 && health.data.status === 'up')

  const books = await json('GET', '/books')
  ok('书籍列表返回', books.code === 0 && books.data.length >= 3)

  const username = 'test' + Date.now()
  const reg = await json('POST', '/users/register', { username, password: '123456', nickname: '测试用户' })
  ok('注册成功', reg.code === 0)

  const dup = await json('POST', '/users/register', { username, password: '123456' })
  ok('重复注册被拒绝', dup.code === 1, dup.message)

  const login = await json('POST', '/users/login', { username, password: '123456' })
  ok('登录成功并返回 token', login.code === 0 && !!login.data.token)

  const badLogin = await json('POST', '/users/login', { username, password: 'wrong' })
  ok('错误密码登录被拒绝', badLogin.code === 1)

  const addBook = await json('POST', '/books', { title: '测试书籍', author: '作者', category: '文学', status: 'reading', tags: ['测试'], summary: '测试摘要' })
  ok('新增书籍成功', addBook.code === 0 && addBook.data.id)
  const bookId = addBook.data.id

  const addRecord = await json('POST', '/records', { bookId, pages: 20, minutes: 30, date: '2026-12-06', note: '冒烟测试' })
  ok('新增记录成功', addRecord.code === 0 && addRecord.data.id)
  const recordId = addRecord.data.id

  const records = await json('GET', '/records?bookId=' + bookId)
  ok('按书查询记录', records.code === 0 && records.data.length === 1)

  const updateRecord = await json('PUT', '/records/' + recordId, { pages: 25, minutes: 40, date: '2026-12-06', note: '已修改' })
  ok('更新记录成功', updateRecord.code === 0 && updateRecord.data.pages === 25)

  const delRecord = await json('DELETE', '/records/' + recordId)
  ok('删除记录成功', delRecord.code === 0)

  const delBook = await json('DELETE', '/books/' + bookId)
  ok('删除书籍成功', delBook.code === 0)

  const missing = await json('GET', '/books/999999')
  ok('查询不存在书籍返回错误', missing.code === 1)

  console.log('')
  console.log('结果：通过 ' + pass + ' 项，失败 ' + fail + ' 项')
  process.exit(fail > 0 ? 1 : 0)
}

main().catch((err) => {
  console.error('测试执行异常', err)
  process.exit(1)
})