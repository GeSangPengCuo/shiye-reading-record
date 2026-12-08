<template>
  <view :class="['page', themeClass]">
    <view class="chat-header">
      <view class="head-main">
        <text class="chat-title">🤖 拾页阅读助手</text>
        <text class="chat-sub">统计 · 笔记 · 阅读计划 · 打卡确认</text>
      </view>
      <view class="head-actions">
        <text class="head-btn" @click="openHistory">会话</text>
        <text class="head-btn" @click="goLibrary">资料库</text>
      </view>
    </view>

    <scroll-view class="msg-list" scroll-y :scroll-into-view="scrollAnchor" scroll-with-animation>
      <view v-if="!loggedIn" class="login-tip">
        <text class="login-tip-text">登录后才能使用助手（需要你的阅读数据）</text>
        <view class="login-btn" @click="goLogin">去登录</view>
      </view>

      <view v-for="(m, i) in messages" :key="i" :id="'msg' + i" :class="['msg-row', m.role]">
        <view :class="['bubble', m.thinking ? 'thinking' : '']">
          <rich-text v-if="m.content" class="bubble-text" :nodes="renderMd(m.content)"></rich-text>

          <view v-if="m.tools && m.tools.length" class="tool-row">
            <text class="tool-chip" v-for="(t, k) in m.tools" :key="k">🔍 {{ t }}</text>
          </view>

          <view v-if="m.cites && m.cites.length" class="cite-box">
            <text class="cite-title">📎 引用来源</text>
            <view class="cite-list">
              <text v-for="(c, k) in m.cites" :key="k" class="cite-item"
                    @click="showCite(c)">{{ c.title }} · 第{{ c.chunk }}段</text>
            </view>
          </view>

          <view v-for="(a, j) in (m.actions || [])" :key="j" class="action-card">
            <text class="action-summary">📝 {{ a.summary }}</text>
            <view v-if="a.status === 'pending'" class="action-btns">
              <view class="act primary" @click="onConfirm(a, true)">确认写入</view>
              <view class="act ghost" @click="onConfirm(a, false)">取消</view>
            </view>
            <text v-else-if="a.status === 'confirmed'" class="action-done">✅ 已写入</text>
            <text v-else-if="a.status === 'rejected'" class="action-done muted">已取消</text>
          </view>
        </view>
      </view>

      <view v-if="sending && !streamingText" class="msg-row assistant">
        <view class="bubble"><text class="bubble-text">正在思考…</text></view>
      </view>
      <view id="msgBottom"></view>
    </scroll-view>

    <view v-if="!sending" class="quick-row">
      <view class="chip" v-for="q in quickQuestions" :key="q" @click="send(q)">{{ q }}</view>
    </view>

    <view class="input-bar">
      <input class="input" v-model="draft" placeholder="问问阅读情况，或说：记录《小王子》30页25分钟"
             confirm-type="send" @confirm="send()" />
      <view :class="['send-btn', sending ? 'disabled' : '']" @click="send()">{{ sending ? '生成中' : '发送' }}</view>
    </view>

    <!-- 历史会话抽屉 -->
    <view v-if="historyOpen" class="mask" @click="historyOpen = false">
      <view class="drawer" @click.stop>
        <view class="drawer-head">
          <text class="drawer-title">历史会话</text>
          <text class="drawer-new" @click="newSession">＋ 新对话</text>
        </view>
        <scroll-view scroll-y class="drawer-list">
          <view v-for="s in sessions" :key="s.id" class="session-item"
                @click="loadSession(s)">
            <view class="session-main">
              <text class="session-title">{{ s.title || '未命名对话' }}</text>
              <text class="session-time">{{ (s.updated_at || s.created_at || '').slice(0, 16) }}</text>
            </view>
            <text class="session-del" @click.stop="removeSession(s)">删除</text>
          </view>
          <text v-if="!sessions.length" class="empty">还没有历史会话</text>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import agentService from '../../services/agentService.js'
import { mdToHtml } from '../../utils/markdown.js'

const TOOL_LABELS = {
  get_reading_stats: '查询阅读统计',
  query_books: '查询书单',
  query_records: '查询阅读记录',
  get_book_detail: '查看书籍详情',
  search_knowledge: '检索我的资料',
  create_reading_plan: '生成阅读计划',
  list_reading_plans: '查询阅读计划',
  save_reading_note: '保存笔记',
  request_add_reading_record: '准备打卡',
  request_add_book: '准备添加书籍',
  request_update_book_status: '准备更新书籍状态'
}

export default {
  data() {
    return {
      messages: [],
      draft: '',
      sending: false,
      streamingText: false,
      sessionId: null,
      scrollAnchor: '',
      historyOpen: false,
      sessions: [],
      quickQuestions: [
        '我这个月读了多少分钟？',
        '我的书单里有哪些书？',
        '帮我生成《小王子》的读书笔记',
        '制定《人类简史》14天每天30分钟的计划'
      ]
    }
  },
  computed: {
    themeClass() {
      return 'theme-' + (store.state.themeKey || 'warm')
    },
    loggedIn() {
      return !!store.state.token
    }
  },
  onShow() {
    if (!this.messages.length && this.loggedIn) {
      this.messages.push({
        role: 'assistant',
        content: '你好，我是拾页阅读助手。可以问我阅读统计、书单，也可以让我帮你记笔记、制定阅读计划。\n资料库上传书籍文本后，我还能引用原文回答问题。'
      })
    }
  },
  methods: {
    goLogin() {
      uni.navigateTo({ url: '/pages/login/login' })
    },
    goLibrary() {
      uni.navigateTo({ url: '/pages/library/library' })
    },
    renderMd(text) {
      return mdToHtml(text || '')
    },
    showCite(c) {
      uni.showModal({
        title: `${c.title} · 第${c.chunk}段`,
        content: c.snippet || '',
        showCancel: false,
        confirmText: '知道了'
      })
    },
    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollAnchor = 'msgBottom'
      })
    },
    async send(text) {
      const content = (text || this.draft || '').trim()
      if (!content || this.sending) return
      if (!this.loggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      this.draft = ''
      this.messages.push({ role: 'user', content })
      this.sending = true
      this.streamingText = false
      this.messages.push({ role: 'assistant', content: '', thinking: false, tools: [], actions: [] })
      let msgIndex = this.messages.length - 1
      this.scrollToBottom()

      const ensureBubble = () => {
        const cur = this.messages[msgIndex]
        if (cur.thinking) {
          this.messages.push({ role: 'assistant', content: '', thinking: false, tools: [], actions: [] })
          msgIndex = this.messages.length - 1
        }
        return this.messages[msgIndex]
      }

      try {
        await agentService.chatStream(content, this.sessionId, {
          onToken: (t) => {
            const m = ensureBubble()
            m.content += t
            this.streamingText = true
            this.scrollToBottom()
          },
          onTool: (name) => {
            // 当前气泡里的话属于"中间过程"，冻结成思考气泡，下一段文本另起一个
            this.messages[msgIndex].thinking = true
            this.messages.push({ role: 'assistant', content: '', thinking: false, tools: [], actions: [] })
            msgIndex = this.messages.length - 1
            const proc = this.messages[msgIndex - 1]
            if (!proc.tools) proc.tools = []
            proc.tools.push(TOOL_LABELS[name] || name)
            this.scrollToBottom()
          },
          onAction: (a) => {
            const m = ensureBubble()
            if (!m.actions) m.actions = []
            m.actions.push({ ...a, status: 'pending' })
            this.scrollToBottom()
          },
          onCitation: (items) => {
            const m = ensureBubble()
            if (!m.cites) m.cites = []
            items.forEach((c) => {
              const dup = m.cites.some((x) => x.title === c.title && x.chunk === c.chunk)
              if (!dup) m.cites.push(c)
            })
            this.scrollToBottom()
          },
          onDone: (reply, sid) => {
            if (sid) this.sessionId = sid
            let m = this.messages[msgIndex]
            if (!m.content && reply) {
              m.content = reply
            } else if (m.content && reply && !m.thinking && m.content !== reply) {
              m.content = reply
            }
            if (!m.content && !(m.actions || []).length) {
              m.content = '（没有返回内容，请换个说法再试）'
            }
          },
          onError: (msg) => {
            this.messages[msgIndex].content = '助手暂时不可用：' + msg
          }
        })
      } catch (e) {
        this.messages[msgIndex].content = '助手暂时不可用：' + ((e && e.message) || '网络错误')
      } finally {
        this.sending = false
        this.streamingText = false
        this.scrollToBottom()
      }
    },
    async onConfirm(action, approve) {
      if (action.status !== 'pending') return
      try {
        const res = await agentService.confirmAction(action.ticket_id, approve)
        if (res && res.ok) {
          action.status = approve ? 'confirmed' : 'rejected'
          if (approve && res.result) {
            this.messages.push({
              role: 'assistant',
              content: `已记录：${res.result.pages || 0} 页 / ${res.result.minutes || 0} 分钟（${res.result.date || ''}）。`
            })
          }
        } else {
          uni.showToast({ title: (res && res.message) || '操作失败', icon: 'none' })
        }
      } catch (e) {
        uni.showToast({ title: '确认失败', icon: 'none' })
      }
      this.scrollToBottom()
    },
    async openHistory() {
      if (!this.loggedIn) {
        uni.showToast({ title: '请先登录', icon: 'none' })
        return
      }
      this.historyOpen = true
      try {
        const list = await agentService.listSessions()
        this.sessions = list || []
      } catch (e) {
        uni.showToast({ title: '会话加载失败', icon: 'none' })
      }
    },
    async loadSession(s) {
      try {
        const rows = await agentService.sessionMessages(s.id)
        this.messages = (rows || [])
          .filter((r) => r.role === 'user' || r.role === 'assistant')
          .map((r) => ({ role: r.role, content: r.content, tools: [], actions: [] }))
        this.sessionId = s.id
        this.historyOpen = false
        this.scrollToBottom()
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' })
      }
    },
    newSession() {
      this.sessionId = null
      this.messages = [{
        role: 'assistant',
        content: '新对话开始。可以问我阅读统计、书单，或让我帮你记笔记、做阅读计划。'
      }]
      this.historyOpen = false
      this.scrollToBottom()
    },
    async removeSession(s) {
      try {
        await agentService.deleteSession(s.id)
        this.sessions = this.sessions.filter((x) => x.id !== s.id)
        if (this.sessionId === s.id) this.newSession()
      } catch (e) {
        uni.showToast({ title: '删除失败', icon: 'none' })
      }
    }
  }
}
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: var(--bg, #fff9f2);
}
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 32rpx 16rpx;
  background: var(--card, #fff);
  border-bottom: 1rpx solid var(--border, #f0e6da);
}
.chat-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: var(--text-1, #3a2e22);
}
.chat-sub {
  display: block;
  font-size: 24rpx;
  color: var(--text-3, #a99a88);
  margin-top: 6rpx;
}
.head-actions {
  display: flex;
  gap: 12rpx;
}
.head-btn {
  font-size: 24rpx;
  color: var(--text-2, #6b5b4a);
  background: var(--bg, #fff9f2);
  border: 1rpx solid var(--border, #f0e6da);
  border-radius: 999rpx;
  padding: 10rpx 22rpx;
}
.msg-list {
  flex: 1;
  padding: 24rpx;
  box-sizing: border-box;
}
.msg-row {
  display: flex;
  margin-bottom: 24rpx;
}
.msg-row.user {
  justify-content: flex-end;
}
.bubble {
  max-width: 82%;
  padding: 20rpx 24rpx;
  border-radius: 24rpx;
  background: var(--card, #fff);
  border: 1rpx solid var(--border, #f0e6da);
}
.bubble.thinking {
  background: #f7f3ee;
  border-style: dashed;
  opacity: 0.9;
}
.msg-row.user .bubble {
  background: var(--primary, #ff7a50);
  border-color: var(--primary, #ff7a50);
}
.msg-row.user .bubble-text {
  color: #fff;
}
.bubble-text {
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--text-1, #3a2e22);
  word-break: break-word;
}
.cite-box {
  margin-top: 14rpx;
  padding-top: 12rpx;
  border-top: 1rpx dashed #e9dfd2;
}
.cite-title {
  display: block;
  font-size: 22rpx;
  color: #8a7a66;
  margin-bottom: 8rpx;
}
.cite-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}
.cite-item {
  font-size: 22rpx;
  color: #a05a34;
  background: #fff6f0;
  border: 1rpx solid #ffd9c4;
  border-radius: 8rpx;
  padding: 6rpx 14rpx;
}
.tool-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 12rpx;
}
.tool-chip {
  font-size: 22rpx;
  color: #8a7a66;
  background: #fff;
  border: 1rpx solid #e9dfd2;
  border-radius: 999rpx;
  padding: 6rpx 16rpx;
}
.action-card {
  margin-top: 16rpx;
  padding: 18rpx;
  border-radius: 16rpx;
  background: #fff4ec;
  border: 1rpx solid #ffd9c4;
}
.action-summary {
  font-size: 26rpx;
  color: #8a4a24;
}
.action-btns {
  display: flex;
  gap: 16rpx;
  margin-top: 14rpx;
}
.act {
  flex: 1;
  text-align: center;
  padding: 14rpx 0;
  border-radius: 999rpx;
  font-size: 26rpx;
}
.act.primary {
  background: var(--primary, #ff7a50);
  color: #fff;
}
.act.ghost {
  background: #fff;
  color: var(--text-2, #6b5b4a);
  border: 1rpx solid var(--border, #f0e6da);
}
.action-done {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #2e9e5b;
}
.action-done.muted {
  color: var(--text-3, #a99a88);
}
.quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  padding: 12rpx 24rpx;
}
.chip {
  font-size: 24rpx;
  color: var(--primary, #ff7a50);
  background: #fff;
  border: 1rpx solid #ffd9c4;
  border-radius: 999rpx;
  padding: 10rpx 20rpx;
}
.input-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 24rpx calc(20rpx + env(safe-area-inset-bottom));
  background: var(--card, #fff);
  border-top: 1rpx solid var(--border, #f0e6da);
}
.input {
  flex: 1;
  height: 76rpx;
  background: var(--bg, #fff9f2);
  border-radius: 999rpx;
  padding: 0 28rpx;
  font-size: 28rpx;
}
.send-btn {
  background: var(--primary, #ff7a50);
  color: #fff;
  font-size: 28rpx;
  padding: 0 36rpx;
  height: 76rpx;
  line-height: 76rpx;
  border-radius: 999rpx;
}
.send-btn.disabled {
  opacity: 0.6;
}
.login-tip {
  text-align: center;
  padding: 80rpx 40rpx;
}
.login-tip-text {
  display: block;
  color: var(--text-2, #6b5b4a);
  font-size: 28rpx;
  margin-bottom: 28rpx;
}
.login-btn {
  display: inline-block;
  background: var(--primary, #ff7a50);
  color: #fff;
  padding: 18rpx 60rpx;
  border-radius: 999rpx;
}
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  justify-content: flex-end;
  z-index: 99;
}
.drawer {
  width: 78%;
  height: 100%;
  background: var(--card, #fff);
  padding: 32rpx 24rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}
.drawer-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-1, #3a2e22);
}
.drawer-new {
  font-size: 24rpx;
  color: var(--primary, #ff7a50);
}
.drawer-list {
  flex: 1;
}
.session-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--border, #f0e6da);
}
.session-title {
  display: block;
  font-size: 26rpx;
  color: var(--text-1, #3a2e22);
}
.session-time {
  display: block;
  font-size: 22rpx;
  color: var(--text-3, #a99a88);
  margin-top: 6rpx;
}
.session-del {
  font-size: 22rpx;
  color: #c05b4d;
}
.empty {
  display: block;
  text-align: center;
  color: var(--text-3, #a99a88);
  font-size: 24rpx;
  margin-top: 60rpx;
}
</style>
