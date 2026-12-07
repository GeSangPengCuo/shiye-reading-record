<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <view class="card hero" v-if="book">
        <view class="cover" :style="{ background: coverBg }">
          <text class="cover-text">{{ firstChar }}</text>
        </view>
        <view class="hero-info">
          <view class="title-row">
            <text class="title">{{ book.title }}</text>
            <status-badge :status="book.status"></status-badge>
          </view>
          <text class="author">{{ book.author }}</text>
          <text class="rating" v-if="book.rating">评分 {{ book.rating }}</text>
          <view class="tags">
            <text v-for="tag in book.tags" :key="tag" class="tag">{{ tag }}</text>
          </view>
        </view>
      </view>

      <view class="card" v-if="book">
        <text class="section">简介</text>
        <text class="summary">{{ book.summary }}</text>
      </view>

      <view class="section-row">
        <text class="section">阅读记录</text>
      </view>

      <view v-for="record in records" :key="record.id" class="card record">
        <text class="record-date">{{ record.date }} · {{ record.pages }} 页</text>
        <text class="record-note">{{ record.note }}</text>
        <view class="record-actions">
          <text class="action" @click="editRecord(record)">编辑</text>
          <text class="action danger" @click="askDelete(record)">删除</text>
        </view>
      </view>

      <empty-state v-if="records.length === 0" text="还没有阅读记录" action-text="添加第一条记录" @action="addRecord"></empty-state>

      <view class="bottom-btn" @click="addRecord">
        <text>添加记录</text>
      </view>
    </view>

    <confirm-dialog :visible="showDelete" title="删除记录" content="确定要删除这条阅读记录吗？" @cancel="showDelete = false" @confirm="confirmDelete"></confirm-dialog>
  </view>
</template>

<script>
import bookService from '../../services/bookService.js'
import recordService from '../../services/recordService.js'
import StatusBadge from '../../components/StatusBadge.vue'
import EmptyState from '../../components/EmptyState.vue'
import ConfirmDialog from '../../components/ConfirmDialog.vue'

const PALETTES = [
  'linear-gradient(135deg, #FFB199, #FF7A50)',
  'linear-gradient(135deg, #8ED1B4, #73C0A0)',
  'linear-gradient(135deg, #9AB0E8, #8595E1)'
]

export default {
  components: { StatusBadge, EmptyState, ConfirmDialog },
  data() {
    return {
      bookId: null,
      book: null,
      records: [],
      showDelete: false,
      deletingId: null
    }
  },
  computed: {
    firstChar() {
      return (this.book && this.book.title ? this.book.title : '书').slice(0, 1)
    },
    coverBg() {
      const index = Number((this.book && this.book.id) || 0) % PALETTES.length
      return PALETTES[index]
    }
  },
  onLoad(option) {
    this.bookId = option.id
  },
  onShow() {
    this.load()
  },
  methods: {
    async load() {
      this.book = await bookService.getBookById(this.bookId)
      this.records = await recordService.getRecords(this.bookId)
    },
    addRecord() {
      uni.navigateTo({ url: '/pages/record-form/record-form?bookId=' + this.bookId })
    },
    editRecord(record) {
      uni.navigateTo({ url: '/pages/record-form/record-form?bookId=' + this.bookId + '&recordId=' + record.id })
    },
    askDelete(record) {
      this.deletingId = record.id
      this.showDelete = true
    },
    async confirmDelete() {
      await recordService.deleteRecord(this.deletingId)
      this.showDelete = false
      uni.showToast({ title: '已删除', icon: 'none' })
      this.load()
    }
  }
}
</script>

<style scoped>
.container {
  padding: 32rpx 32rpx 160rpx;
}
.card {
  background: var(--card);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid var(--border);
}
.hero {
  display: flex;
}
.cover {
  width: 160rpx;
  height: 220rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-text {
  color: #FFFFFF;
  font-size: 64rpx;
  font-weight: 700;
}
.hero-info {
  flex: 1;
  margin-left: 24rpx;
}
.title-row {
  display: flex;
  align-items: center;
}
.title {
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
}
.author {
  display: block;
  font-size: 26rpx;
  color: var(--text-3);
  margin-top: 12rpx;
}
.rating {
  display: block;
  font-size: 26rpx;
  color: var(--text-2);
  margin-top: 8rpx;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 16rpx;
}
.tag {
  font-size: 22rpx;
  color: var(--primary);
  background: rgba(255, 122, 80, 0.10);
  border-radius: 12rpx;
  padding: 6rpx 16rpx;
  margin-right: 12rpx;
}
.section {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-1);
}
.summary {
  display: block;
  font-size: 26rpx;
  color: var(--text-2);
  line-height: 1.6;
  margin-top: 12rpx;
}
.section-row {
  margin: 8rpx 0 16rpx;
}
.record-date {
  display: block;
  font-size: 24rpx;
  color: var(--text-3);
}
.record-note {
  display: block;
  font-size: 28rpx;
  color: var(--text-1);
  margin-top: 12rpx;
}
.record-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16rpx;
}
.action {
  font-size: 24rpx;
  color: var(--primary);
  margin-left: 32rpx;
}
.action.danger {
  color: #E85D3A;
}
.bottom-btn {
  position: fixed;
  left: 32rpx;
  right: 32rpx;
  bottom: 40rpx;
  background: var(--primary);
  color: #FFFFFF;
  text-align: center;
  border-radius: 999rpx;
  padding: 26rpx;
  font-size: 32rpx;
  font-weight: 700;
}
</style>
