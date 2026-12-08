const express = require('express')
const cors = require('cors')
const auth = require('./auth')

const app = express()
app.use(cors())
app.use(express.json())

// 请求日志：方便观察前端是否调用到后端
app.use((req, res, next) => {
  console.log(new Date().toLocaleTimeString(), req.method, req.url)
  next()
})

app.use('/api/users', require('./routes/users'))
// 业务数据按 req.user.id 隔离；过渡期用 optionalVerify 兼容未带 token 的旧版前端
app.use('/api/books', auth.optionalVerify, require('./routes/books'))
app.use('/api/records', auth.optionalVerify, require('./routes/records'))
app.use('/api/stats', auth.optionalVerify, require('./routes/stats'))

app.get('/api/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { status: 'up' } })
})

app.use((req, res) => {
  res.status(404).json({ code: 1, message: '接口不存在', data: null })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ code: 1, message: '服务器错误', data: null })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log('reading-record server running at http://localhost:' + PORT)
})
