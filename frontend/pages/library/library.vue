<template>
  <view :class="['page', themeClass]">
    <view class="tabs">
      <view v-for="t in tabs" :key="t.key" :class="['tab', activeTab === t.key ? 'on' : '']"
            @click="switchTab(t.key)">{{ t.name }}</view>
    </view>

    <!-- 资料库 -->
    <view v-if="activeTab === 'docs'" class="panel">
      <view class="tip">
        <text class="tip-text">上传书籍正文（.txt / .md），助手回答时就会引用原文；不上传也能用统计、笔记、计划功能。</text>
      </view>
      <view class="upload-card">
        <picker mode="selector" :range="bookLabels" :value="bookIndex" @change="onBookChange">
          <view class="picker-line">
            <text class="picker-label">关联书籍</text>
            <text class="picker-value">{{ bookLabels[bookIndex] }} ▾</text>
          </view>
        </picker>
        <view class="upload-btn" @click="pickFile">{{ uploading ? '上传中…' : '选择文件并上传' }}</view>
      </view>

      <view v-for="d in documents" :key="d.id" class="row-card">
        <view class="row-main">
          <text class="row-title">{{ d.filename }}</text>
          <text class="row-sub">{{ d.chunks }} 段 · {{ (d.created_at || '').slice(0, 16) }}</text>
        </view>
        <text class="row-del" @click="removeDoc(d)">删除</text>
      </view>
      <text v-if="!documents.length" class="empty">还没有上传任何资料</text>
    </view>

    <!-- 笔记 -->
    <view v-if="activeTab === 'notes'" class="panel">
      <view v-for="n in notes" :key="n.id" class="row-card" @click="openNote(n)">
        <view class="row-main">
          <text class="row-title">《{{ n.book_title }}》</text>
          <text class="row-sub">{{ n.preview }}</text>
          <text class="row-time">{{ (n.created_at || '').slice(0, 16) }}</text>
        </view>
        <text class="row-del" @click.stop="removeNote(n)">删除</text>
      </view>
      <text v-if="!notes.length" class="empty">还没有笔记，去助手页说“帮我给《书名》写读书笔记”</text>
    </view>

    <!-- 阅读计划 -->
    <view v-if="activeTab === 'plans'" class="panel">
      <view v-for="p in plans" :key="p.id" class="row-card">
        <view class="row-main">
          <text class="row-title">《{{ p.book_title }}》</text>
          <text class="row-sub">{{ p.days }} 天 · 每天 {{ p.minutes_per_day }} 分钟 · {{ p.status === 'done' ? '已完成' : (p.status === 'dropped' ? '已放弃' : '进行中') }}</text>
          <text class="row-time">{{ (p.created_at || '').slice(0, 16) }}</text>
        </view>
        <text class="row-act" @click="togglePlan(p)">{{ p.status === 'done' ? '恢复' : '完成' }}</text>
      </view>
      <text v-if="!plans.length" class="empty">还没有阅读计划，去助手页说“制定《书名》7 天每天 30 分钟的计划”</text>
    </view>

    <!-- 笔记详情 -->
    <view v-if="noteOpen" class="mask" @click="noteOpen = false">
      <view class="note-sheet" @click.stop>
        <text class="note-title">《{{ noteDetail.book_title }}》读书笔记</text>
        <scroll-view scroll-y class="note-body">
          <rich-text v-if="noteDetail.content_md" class="note-text" :nodes="renderMd(noteDetail.content_md)"></rich-text>
        </scroll-view>
        <view class="note-acts">
          <view class="note-act" @click="copyNote">复制</view>
          <view class="note-act primary" @click="exportNote">导出 .md</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import agentService from '../../services/agentService.js'
import request from '../../services/request.js'
import { mdToHtml } from '../../utils/markdown.js'

export default {
  data() {
    return {
      tabs: [
        { key: 'docs', name: '资料库' },
        { key: 'notes', name: '我的笔记' },
        { key: 'plans', name: '阅读计划' }
      ],
      activeTab: 'docs',
      documents: [],
      notes: [],
      plans: [],
      books: [],
      bookIndex: 0,
      uploading: false,
      noteOpen: false,
      noteDetail: { book_title: '', content_md: '' }
    }
  },
  computed: {
    themeClass() {
      return 'theme-' + (store.state.themeKey || 'warm')
    },
    bookLabels() {
      return ['不关联具体书籍'].concat(this.books.map((b) => '《' + b.title + '》'))
    }
  },
  onLoad() {
    if (!store.state.token) {
      uni.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => uni.navigateTo({ url: '/pages/login/login' }), 600)
      return
    }
    this.loadBooks()
    this.loadDocs()
  },
  methods: {
    switchTab(key) {
      this.activeTab = key
      if (key === 'notes') this.loadNotes()
      if (key === 'plans') this.loadPlans()
      if (key === 'docs') this.loadDocs()
    },
    renderMd(text) {
      return mdToHtml(text || '')
    },
    async loadBooks() {
      try {
        const list = await request.request({ url: '/books' })
        this.books = list || []
      } catch (e) {
        this.books = []
      }
    },
    onBookChange(e) {
      this.bookIndex = Number(e.detail.value)
    },
    async loadDocs() {
      try {
        this.documents = (await agentService.listDocuments()) || []
      } catch (e) {
        this.documents = []
      }
    },
    async loadNotes() {
      try {
        this.notes = (await agentService.listNotes()) || []
      } catch (e) {
        this.notes = []
      }
    },
    async loadPlans() {
      try {
        this.plans = (await agentService.listPlans()) || []
      } catch (e) {
        this.plans = []
      }
    },
    pickFile() {
      if (this.uploading) return
      // #ifdef H5
      uni.chooseFile({
        count: 1,
        extension: ['.txt', '.md'],
        success: (res) => {
          const file = (res.tempFiles || [])[0]
          const path = (file && (file.path || file.url)) || (res.tempFilePaths || [])[0]
          this.doUpload(path, file)
        }
      })
      // #endif
      // #ifndef H5
      uni.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ['txt', 'md'],
        success: (res) => {
          const file = (res.tempFiles || [])[0]
          this.doUpload(file.path, file)
        }
      })
      // #endif
    },
    async doUpload(filePath, file) {
      if (!filePath) return
      const size = (file && file.size) || 0
      if (size > 8 * 1024 * 1024) {
        uni.showToast({ title: '文件超过 8MB，请拆分后再传', icon: 'none' })
        return
      }
      this.uploading = true
      const book = this.bookIndex > 0 ? this.books[this.bookIndex - 1] : null
      try {
        const data = await agentService.uploadKnowledge(filePath, book ? book.id : null)
        uni.showToast({ title: `已入库 ${data.chunks} 段`, icon: 'none' })
        this.loadDocs()
      } catch (e) {
        uni.showToast({ title: (e && e.message) || '上传失败', icon: 'none' })
      } finally {
        this.uploading = false
      }
    },
    removeDoc(d) {
      uni.showModal({
        title: '删除资料',
        content: '删除后助手将不再引用《' + d.filename + '》',
        success: async (r) => {
          if (!r.confirm) return
          try {
            await agentService.deleteDocument(d.id)
            this.loadDocs()
          } catch (e) {
            uni.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      })
    },
    async openNote(n) {
      try {
        const detail = await agentService.getNote(n.id)
        this.noteDetail = detail
        this.noteOpen = true
      } catch (e) {
        uni.showToast({ title: '笔记加载失败', icon: 'none' })
      }
    },
    copyNote() {
      uni.setClipboardData({ data: this.noteDetail.content_md || '' })
    },
    exportNote() {
      const text = this.noteDetail.content_md || ''
      const name = `《${this.noteDetail.book_title || '读书笔记'}》读书笔记.md`
      // #ifdef H5
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(a.href)
      // #endif
      // #ifndef H5
      uni.setClipboardData({
        data: text,
        success: () => uni.showToast({ title: '已复制，可粘贴到文件', icon: 'none' })
      })
      // #endif
    },
    removeNote(n) {
      uni.showModal({
        title: '删除笔记',
        content: '确定删除《' + n.book_title + '》这篇笔记？',
        success: async (r) => {
          if (!r.confirm) return
          try {
            await agentService.deleteNote(n.id)
            this.loadNotes()
          } catch (e) {
            uni.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      })
    },
    async togglePlan(p) {
      const next = p.status === 'done' ? 'active' : 'done'
      try {
        await agentService.updatePlanStatus(p.id, next)
        p.status = next
        uni.showToast({ title: next === 'done' ? '已标记完成' : '已恢复进行中', icon: 'none' })
      } catch (e) {
        uni.showToast({ title: '更新失败', icon: 'none' })
      }
    }
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: var(--bg, #fff9f2);
  padding-bottom: 40rpx;
  box-sizing: border-box;
}
.tabs {
  display: flex;
  background: var(--card, #fff);
  border-bottom: 1rpx solid var(--border, #f0e6da);
}
.tab {
  flex: 1;
  text-align: center;
  padding: 26rpx 0;
  font-size: 28rpx;
  color: var(--text-2, #6b5b4a);
}
.tab.on {
  color: var(--primary, #ff7a50);
  font-weight: 700;
  border-bottom: 4rpx solid var(--primary, #ff7a50);
}
.panel {
  padding: 24rpx;
}
.tip {
  background: #fff4ec;
  border: 1rpx solid #ffd9c4;
  border-radius: 16rpx;
  padding: 18rpx;
  margin-bottom: 20rpx;
}
.tip-text {
  font-size: 24rpx;
  color: #8a4a24;
  line-height: 1.5;
}
.upload-card {
  background: var(--card, #fff);
  border: 1rpx solid var(--border, #f0e6da);
  border-radius: 20rpx;
  padding: 8rpx 24rpx 24rpx;
  margin-bottom: 20rpx;
}
.picker-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--border, #f0e6da);
}
.picker-label {
  font-size: 26rpx;
  color: var(--text-2, #6b5b4a);
}
.picker-value {
  font-size: 26rpx;
  color: var(--primary, #ff7a50);
}
.upload-btn {
  margin-top: 22rpx;
  text-align: center;
  background: var(--primary, #ff7a50);
  color: #fff;
  border-radius: 999rpx;
  padding: 20rpx 0;
  font-size: 28rpx;
}
.row-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--card, #fff);
  border: 1rpx solid var(--border, #f0e6da);
  border-radius: 20rpx;
  padding: 22rpx 24rpx;
  margin-bottom: 16rpx;
}
.row-main {
  flex: 1;
  margin-right: 16rpx;
}
.row-title {
  display: block;
  font-size: 28rpx;
  color: var(--text-1, #3a2e22);
  font-weight: 600;
}
.row-sub {
  display: block;
  font-size: 24rpx;
  color: var(--text-2, #6b5b4a);
  margin-top: 8rpx;
  line-height: 1.4;
}
.row-time {
  display: block;
  font-size: 22rpx;
  color: var(--text-3, #a99a88);
  margin-top: 8rpx;
}
.row-del {
  font-size: 24rpx;
  color: #c05b4d;
}
.row-act {
  font-size: 24rpx;
  color: var(--primary, #ff7a50);
}
.empty {
  display: block;
  text-align: center;
  color: var(--text-3, #a99a88);
  font-size: 24rpx;
  margin-top: 80rpx;
  line-height: 1.6;
  padding: 0 40rpx;
}
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: flex-end;
  z-index: 99;
}
.note-sheet {
  width: 100%;
  max-height: 82vh;
  background: var(--card, #fff);
  border-radius: 28rpx 28rpx 0 0;
  padding: 32rpx 32rpx calc(32rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
.note-title {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-1, #3a2e22);
  margin-bottom: 20rpx;
}
.note-body {
  flex: 1;
  max-height: 56vh;
}
.note-text {
  font-size: 27rpx;
  line-height: 1.75;
  color: var(--text-1, #3a2e22);
  white-space: pre-wrap;
  word-break: break-word;
}
.note-acts {
  display: flex;
  gap: 20rpx;
  margin-top: 24rpx;
}
.note-act {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  border-radius: 999rpx;
  font-size: 28rpx;
  background: var(--bg, #fff9f2);
  color: var(--text-2, #6b5b4a);
  border: 1rpx solid var(--border, #f0e6da);
}
.note-act.primary {
  background: var(--primary, #ff7a50);
  color: #fff;
  border-color: var(--primary, #ff7a50);
}
</style>
