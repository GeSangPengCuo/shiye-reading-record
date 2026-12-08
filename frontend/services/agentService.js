// 智能助手服务：走 agent-hub（/agent/v1），与业务后端 /api 区分
import request from './request.js'

function agentBase() {
  // 业务后端地址去掉 /api 后缀后拼接 /agent/v1（agent-hub 与业务后端同源部署）
  return request.getBaseUrl().replace(/\/api\/?$/, '') + '/agent/v1'
}

function authHeader() {
  const token = request.getToken()
  return token ? { Authorization: 'Bearer ' + token } : {}
}

function post(path, data) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: agentBase() + path,
      method: 'POST',
      data,
      header: { 'Content-Type': 'application/json', ...authHeader() },
      success: (res) => {
        if (res.statusCode === 401) {
          uni.showToast({ title: '请先登录后使用助手', icon: 'none' })
          reject(res.data || { message: '未登录' })
          return
        }
        if (res.data && res.data.code === 0) {
          resolve(res.data.data)
        } else {
          reject(res.data || { message: '助手服务异常' })
        }
      },
      fail: (err) => reject(err)
    })
  })
}

function get(path) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: agentBase() + path,
      method: 'GET',
      header: authHeader(),
      success: (res) => {
        if (res.statusCode === 401) {
          reject(res.data || { message: '未登录' })
          return
        }
        if (res.data && res.data.code === 0) {
          resolve(res.data.data)
        } else {
          reject(res.data || { message: '助手服务异常' })
        }
      },
      fail: (err) => reject(err)
    })
  })
}

function del(path) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: agentBase() + path,
      method: 'DELETE',
      header: authHeader(),
      success: (res) => {
        if (res.data && res.data.code === 0) resolve(res.data)
        else reject(res.data || { message: '删除失败' })
      },
      fail: (err) => reject(err)
    })
  })
}

// 非流式对话；返回 { session_id, reply, actions, tool_calls }
function chatSync(message, sessionId) {
  return post('/chat/sync', { app: 'reading', message, session_id: sessionId || null })
}

function parseEventBlock(raw) {
  let event = 'message'
  const dataLines = []
  raw.split('\n').forEach((line) => {
    if (line.indexOf('event:') === 0) event = line.slice(6).trim()
    else if (line.indexOf('data:') === 0) dataLines.push(line.slice(5).trim())
  })
  if (!dataLines.length) return null
  try {
    return { event, data: JSON.parse(dataLines.join('\n')) }
  } catch (e) {
    return null
  }
}

// 流式对话（H5 走 fetch + SSE，真流式；其它端自动降级为整段返回 + 打字机）
// handlers: { onToken(text), onTool(name,args), onAction(action), onSession(id), onDone(reply,sessionId), onError(msg) }
async function chatStream(message, sessionId, handlers) {
  const h = handlers || {}
  const body = { app: 'reading', message, session_id: sessionId || null }
  const url = agentBase() + '/chat'
  const headers = { 'Content-Type': 'application/json', ...authHeader() }

  // #ifdef H5
  try {
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
    if (resp.status === 401) {
      h.onError && h.onError('请先登录后使用助手')
      return
    }
    if (!resp.ok || !resp.body) {
      h.onError && h.onError('助手服务返回 ' + resp.status)
      return
    }
    const reader = resp.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    let finalReply = ''
    let sid = sessionId
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let idx = buffer.indexOf('\n\n')
      while (idx >= 0) {
        const raw = buffer.slice(0, idx)
        buffer = buffer.slice(idx + 2)
        const ev = parseEventBlock(raw)
        if (ev) {
          if (ev.event === 'token' && h.onToken) h.onToken(ev.data.delta || '')
          else if (ev.event === 'tool_call' && h.onTool) h.onTool(ev.data.name, ev.data.args)
          else if (ev.event === 'action' && h.onAction) h.onAction(ev.data)
          else if (ev.event === 'citation' && h.onCitation) h.onCitation(ev.data.items || [])
          else if (ev.event === 'session') sid = ev.data.session_id
          else if (ev.event === 'done') finalReply = ev.data.reply || ''
          else if (ev.event === 'error' && h.onError) h.onError(ev.data.message || '助手处理失败')
        }
        idx = buffer.indexOf('\n\n')
      }
    }
    if (h.onDone) h.onDone(finalReply, sid)
    return
  } catch (e) {
    if (h.onError) h.onError((e && e.message) || '网络错误')
    return
  }
  // #endif

  // #ifndef H5
  try {
    const data = await chatSync(message, sessionId)
    const text = data.reply || ''
    const step = Math.max(1, Math.ceil(text.length / 60))
    for (let i = 0; i < text.length; i += step) {
      if (h.onToken) h.onToken(text.slice(i, i + step))
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 16))
    }
    ;(data.tool_calls || []).forEach((t) => h.onTool && h.onTool(t.name, t.args))
    ;(data.actions || []).forEach((a) => h.onAction && h.onAction(a))
    if (data.citations && data.citations.length && h.onCitation) h.onCitation(data.citations)
    if (h.onDone) h.onDone(text, data.session_id)
  } catch (e) {
    if (h.onError) h.onError((e && e.message) || '网络错误')
  }
  // #endif
}

// 确认/取消写操作（记录打卡等）
function confirmAction(ticketId, approve) {
  return post('/actions/confirm', { ticket_id: ticketId, approve })
}

// 会话
function listSessions() {
  return get('/sessions?app=reading')
}
function sessionMessages(sessionId) {
  return get('/sessions/' + sessionId + '/messages')
}
function deleteSession(sessionId) {
  return del('/sessions/' + sessionId)
}

// 知识库（RAG）
function listDocuments() {
  return get('/knowledge/documents?app=reading')
}
function deleteDocument(docId) {
  return del('/knowledge/documents/' + docId + '?app=reading')
}
function uploadKnowledge(filePath, bookId) {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: agentBase() + '/knowledge/upload',
      filePath,
      name: 'file',
      formData: {
        app: 'reading',
        book_id: bookId ? String(bookId) : ''
      },
      header: authHeader(),
      success: (res) => {
        let body = {}
        try {
          body = JSON.parse(res.data)
        } catch (e) {
          body = {}
        }
        if (body.code === 0) resolve(body.data)
        else reject(body || { message: '上传失败' })
      },
      fail: (err) => reject(err)
    })
  })
}

// 笔记
function listNotes() {
  return get('/notes?app=reading')
}
function getNote(noteId) {
  return get('/notes/' + noteId)
}
function deleteNote(noteId) {
  return del('/notes/' + noteId)
}

// 阅读计划
function listPlans() {
  return get('/plans')
}
function updatePlanStatus(planId, status) {
  return post('/plans/' + planId + '/status?status=' + (status || 'done'), {})
}

export default {
  chatSync,
  chatStream,
  confirmAction,
  listSessions,
  sessionMessages,
  deleteSession,
  listDocuments,
  uploadKnowledge,
  deleteDocument,
  listNotes,
  getNote,
  deleteNote,
  listPlans,
  updatePlanStatus
}
