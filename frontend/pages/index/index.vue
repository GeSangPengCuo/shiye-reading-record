<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="greet">{{ greeting }}，今天读点什么？</text>

      <view class="card stats-card">
        <view class="stat">
          <text class="num">{{ stats.reading }}</text>
          <text class="cap">在读</text>
        </view>
        <view class="stat">
          <text class="num">{{ stats.done }}</text>
          <text class="cap">已读</text>
        </view>
        <view class="stat">
          <text class="num">{{ stats.days }}</text>
          <text class="cap">记录天数</text>
        </view>
      </view>

      <view :class="['checkin-btn', { checked: todayChecked }]" @click="checkIn">
        <text>{{ todayChecked ? '今日已打卡' : '今日打卡' }}</text>
      </view>

      <view class="assistant-entry" @click="goAssistant">
        <text class="ae-icon">🤖</text>
        <view class="ae-text">
          <text class="ae-title">智能阅读助手</text>
          <text class="ae-sub">问统计 · 写笔记 · 生成阅读计划</text>
        </view>
        <text class="ae-arrow">›</text>
      </view>

      <view class="section-title">
        <text>正在阅读</text>
        <text class="more" @click="goList">全部书单</text>
      </view>

      <scroll-view v-if="readingBooks.length" class="reading-scroll" scroll-x>
        <view v-for="book in readingBooks" :key="book.id" class="mini-book" @click="goDetail(book)">
          <view class="mini-cover">{{ book.title.slice(0, 1) }}</view>
          <text class="mini-title">{{ book.title }}</text>
        </view>
      </scroll-view>
      <empty-state v-else text="还没有在读书籍" action-text="去添加一本" @action="goAddBook"></empty-state>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import bookService from '../../services/bookService.js'
import recordService from '../../services/recordService.js'
import format from '../../utils/format.js'
import BookCard from '../../components/BookCard.vue'
import EmptyState from '../../components/EmptyState.vue'

export default {
  components: { BookCard, EmptyState },
  data() {
    return {
      books: [],
      records: [],
      checkins: [],
      today: format.today()
    }
  },
  computed: {
    greeting() {
      const hour = new Date().getHours()
      if (hour < 6) return '夜深了'
      if (hour < 11) return '早上好'
      if (hour < 13) return '中午好'
      if (hour < 18) return '下午好'
      return '晚上好'
    },
    stats() {
      const reading = this.books.filter((b) => b.status === 'reading').length
      const done = this.books.filter((b) => b.status === 'done').length
      const dates = new Set(this.records.map((r) => r.date))
      return { reading, done, days: dates.size }
    },
    readingBooks() {
      return this.books.filter((b) => b.status === 'reading')
    },
    todayChecked() {
      return this.checkins.includes(this.today)
    }
  },
  onShow() {
    store.setSelectedTab(0)
    // #ifdef MP-WEIXIN
    const scope = this.$scope
    if (scope && typeof scope.getTabBar === 'function') {
      const tabBar = scope.getTabBar()
      if (tabBar) tabBar.setData({ selected: 0 })
    }
    // #endif
    this.loadData()

  },
  methods: {
    async loadData() {
      this.books = await bookService.getBooks()
      this.records = await recordService.getAllRecords()
      this.checkins = uni.getStorageSync('checkins') || []
    },
    goList() {
      uni.switchTab({ url: '/pages/book-list/book-list' })
    },
    goDetail(book) {
      uni.navigateTo({ url: '/pages/book-detail/book-detail?id=' + book.id })
    },
    goAddBook() {
      uni.navigateTo({ url: '/pages/add-book/add-book' })
    },
    goAssistant() {
      uni.navigateTo({ url: '/pages/assistant/assistant' })
    },
    checkIn() {
      if (this.todayChecked) return
      const checkins = uni.getStorageSync('checkins') || []
      checkins.push(this.today)
      uni.setStorageSync('checkins', checkins)
      this.checkins = checkins
      uni.showToast({ title: '打卡成功', icon: 'success' })
    }
  }
}
</script>

<style scoped>
.container {
  padding: 32rpx 32rpx 200rpx;
}
.greet {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin-bottom: 24rpx;
}
.card {
  background: var(--card);
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid var(--border);
}
.stats-card {
  display: flex;
  justify-content: space-around;
  text-align: center;
  margin-bottom: 24rpx;
}
.stat {
  display: flex;
  flex-direction: column;
}
.num {
  font-size: 44rpx;
  font-weight: 800;
  color: var(--primary);
}
.cap {
  font-size: 24rpx;
  color: var(--text-3);
  margin-top: 8rpx;
}
.checkin-btn {
  background: var(--primary);
  color: #FFFFFF;
  text-align: center;
  border-radius: 999rpx;
  padding: 24rpx;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 32rpx;
}
.checkin-btn.checked {
  background: var(--text-3);
}
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 24rpx 0;
}
.section-title text {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-1);
}
.more {
  font-size: 26rpx;
  color: var(--primary);
  font-weight: 400;
}
.reading-scroll {
  white-space: nowrap;
}
.mini-book {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  width: 160rpx;
  margin-right: 20rpx;
}
.mini-cover {
  width: 120rpx;
  height: 160rpx;
  border-radius: 16rpx;
  background: var(--primary);
  color: #FFFFFF;
  font-size: 48rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mini-title {
  font-size: 24rpx;
  color: var(--text-1);
  margin-top: 12rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 160rpx;
}
.assistant-entry {
  display: flex;
  align-items: center;
  margin: 24rpx 0 8rpx;
  padding: 24rpx 28rpx;
  border-radius: 20rpx;
  background: linear-gradient(135deg, #fff1e8, #ffe2d1);
  border: 1rpx solid #ffd0b3;
}
.ae-icon {
  font-size: 48rpx;
  margin-right: 20rpx;
}
.ae-text {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.ae-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #8a4a24;
}
.ae-sub {
  font-size: 24rpx;
  color: #b07a55;
  margin-top: 6rpx;
}
.ae-arrow {
  font-size: 44rpx;
  color: #d08a5e;
}
</style>
