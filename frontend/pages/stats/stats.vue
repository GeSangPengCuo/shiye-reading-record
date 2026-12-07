<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="title">阅读统计</text>

      <view class="card">
        <text class="card-title">本周阅读天数</text>
        <view class="week-chart">
          <view v-for="(day, index) in weekBars" :key="index" class="bar-col">
            <view class="bar" :style="{ height: day + '%', background: index === todayIndex ? 'var(--primary)' : 'rgba(0,0,0,0.08)' }"></view>
            <text class="bar-label">{{ weekLabels[index] }}</text>
          </view>
        </view>
      </view>

      <view class="card">
        <text class="card-title">分类占比</text>
        <view v-for="item in categoryRatio" :key="item.name" class="ratio-row">
          <text class="ratio-name">{{ item.name }}</text>
          <view class="ratio-track">
            <view class="ratio-fill" :style="{ width: item.percent + '%' }"></view>
          </view>
          <text class="ratio-value">{{ item.percent }}%</text>
        </view>
      </view>

      <view class="card summary-card">
        <view class="sum-item">
          <text class="sum-num">{{ monthMinutes }}</text>
          <text class="sum-cap">本月阅读分钟</text>
        </view>
        <view class="sum-item">
          <text class="sum-num">{{ recordCount }}</text>
          <text class="sum-cap">累计记录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import bookService from '../../services/bookService.js'
import recordService from '../../services/recordService.js'

export default {
  data() {
    return {
      books: [],
      records: [],
      weekLabels: ['一', '二', '三', '四', '五', '六', '日'],
      todayIndex: 6
    }
  },
  computed: {
    weekBars() {
      // 用记录日期分布做演示柱状图，真实数据来自本地记录
      const counts = [0, 0, 0, 0, 0, 0, 0]
      const now = new Date()
      const start = new Date(now)
      start.setDate(now.getDate() - this.todayIndex)
      this.records.forEach((r) => {
        const d = new Date(r.date)
        if (d >= start && d <= now) {
          const diff = Math.floor((d - start) / 86400000)
          if (diff >= 0 && diff < 7) counts[diff] += 1
        }
      })
      const max = Math.max(1, ...counts)
      return counts.map((c) => Math.round((c / max) * 100))
    },
    categoryRatio() {
      const total = this.books.length || 1
      const map = {}
      this.books.forEach((b) => {
        const key = b.category || '其他'
        map[key] = (map[key] || 0) + 1
      })
      return Object.keys(map).map((name) => ({
        name,
        percent: Math.round((map[name] / total) * 100)
      }))
    },
    monthMinutes() {
      const now = new Date()
      const month = now.getFullYear() + '-' + (now.getMonth() + 1 < 10 ? '0' : '') + (now.getMonth() + 1)
      return this.records
        .filter((r) => r.date.startsWith(month))
        .reduce((sum, r) => sum + (r.minutes || 0), 0)
    },
    recordCount() {
      return this.records.length
    }
  },
  onShow() {
    store.setSelectedTab(2)
    // #ifdef MP-WEIXIN
    const scope = this.$scope
    if (scope && typeof scope.getTabBar === 'function') {
      const tabBar = scope.getTabBar()
      if (tabBar) tabBar.setData({ selected: 2 })
    }
    // #endif
    this.loadData()

  },
  methods: {
    async loadData() {
      this.books = await bookService.getBooks()
      this.records = await recordService.getAllRecords()
      this.todayIndex = (new Date().getDay() + 6) % 7
    }
  }
}
</script>

<style scoped>
.container {
  padding: 32rpx 32rpx 200rpx;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin-bottom: 24rpx;
}
.card {
  background: var(--card);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid var(--border);
}
.card-title {
  display: block;
  font-size: 26rpx;
  color: var(--text-3);
  margin-bottom: 20rpx;
}
.week-chart {
  display: flex;
  align-items: flex-end;
  height: 160rpx;
}
.bar-col {
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
}
.bar {
  width: 40rpx;
  border-radius: 12rpx 12rpx 0 0;
  transition: height 0.3s;
}
.bar-label {
  font-size: 22rpx;
  color: var(--text-3);
  margin-top: 8rpx;
}
.ratio-row {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}
.ratio-name {
  width: 100rpx;
  font-size: 24rpx;
  color: var(--text-2);
}
.ratio-track {
  flex: 1;
  height: 20rpx;
  background: var(--bg);
  border-radius: 999rpx;
  overflow: hidden;
}
.ratio-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 999rpx;
}
.ratio-value {
  width: 80rpx;
  text-align: right;
  font-size: 24rpx;
  color: var(--text-3);
}
.summary-card {
  display: flex;
  justify-content: space-around;
  text-align: center;
}
.sum-num {
  display: block;
  font-size: 44rpx;
  font-weight: 800;
  color: var(--primary);
}
.sum-cap {
  display: block;
  font-size: 24rpx;
  color: var(--text-3);
  margin-top: 8rpx;
}
</style>
