<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <!-- 未登录 -->
      <view v-if="!user" class="guest">
        <text class="logo">📖</text>
        <text class="welcome">欢迎来到拾页</text>
        <text class="desc">登录后同步你的阅读记录</text>
        <view class="btn primary" @click="goLogin">登录</view>
        <view class="btn ghost" @click="goRegister">注册</view>
      </view>

      <!-- 已登录 -->
      <view v-else>
        <view class="card user-card">
          <view class="avatar">
            <text>{{ user.avatar || '拾' }}</text>
          </view>
          <view class="user-info">
            <text class="nickname">{{ user.nickname || user.username }}</text>
            <text class="account">账号：{{ user.username }}</text>
          </view>
        </view>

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

        <view class="card theme-card">
          <text class="card-title">主题设置</text>
          <view v-for="theme in themes" :key="theme.key" :class="['theme-item', { on: themeKey === theme.key }]" @click="selectTheme(theme.key)">
            <text class="theme-name">{{ themeKey === theme.key ? '✓ ' : '' }}{{ theme.name }}</text>
            <view class="swatch" :style="{ background: theme.primary }"></view>
          </view>
        </view>

        <view class="card data-card">
          <view class="data-row">
            <text class="data-label">使用后端接口</text>
            <switch :checked="useApi" color="#FF7A50" @change="toggleApi" />
          </view>
          <text class="data-tip">后端地址：{{ baseUrl }}</text>
        </view>

        <view class="btn ghost" @click="showLogout = true">退出登录</view>
      </view>

      <confirm-dialog :visible="showLogout" title="退出登录" content="确定要退出当前账号吗？" @cancel="showLogout = false" @confirm="confirmLogout"></confirm-dialog>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import bookService from '../../services/bookService.js'
import recordService from '../../services/recordService.js'
import themeService from '../../services/themeService.js'
import request from '../../services/request.js'
import ConfirmDialog from '../../components/ConfirmDialog.vue'

export default {
  components: { ConfirmDialog },
  data() {
    return {
      showLogout: false,
      useApi: false,
      books: [],
      records: []
    }
  },
  computed: {
    baseUrl() {
      return request.getBaseUrl()
    },
    user() {
      return store.state.user
    },
    themeKey() {
      return store.state.themeKey
    },
    themes() {
      return themeService.getThemes()
    },
    stats() {
      const reading = this.books.filter((b) => b.status === 'reading').length
      const done = this.books.filter((b) => b.status === 'done').length
      const days = new Set(this.records.map((r) => r.date)).size
      return { reading, done, days }
    }
  },
  onShow() {
    this.useApi = request.isApiEnabled()
    store.setSelectedTab(3)
    // #ifdef MP-WEIXIN
    const scope = this.$scope
    if (scope && typeof scope.getTabBar === 'function') {
      const tabBar = scope.getTabBar()
      if (tabBar) tabBar.setData({ selected: 3 })
    }
    // #endif
    this.loadData()

  },
  methods: {
    async loadData() {
      this.books = await bookService.getBooks()
      this.records = await recordService.getAllRecords()
    },
    toggleApi(e) {
      const enabled = e.detail.value
      request.setApiEnabled(enabled)
      this.useApi = enabled
      uni.showToast({ title: enabled ? '已切换为后端数据' : '已切换为本地数据', icon: 'none' })
      this.loadData()
    },
    goLogin() {
      uni.navigateTo({ url: '/pages/login/login' })
    },
    goRegister() {
      uni.navigateTo({ url: '/pages/register/register' })
    },
    selectTheme(key) {
      themeService.setTheme(key)
      uni.showToast({ title: '主题已切换', icon: 'none' })
    },
    confirmLogout() {
      store.logout()
      this.showLogout = false
      uni.showToast({ title: '已退出登录', icon: 'none' })
    }
  }
}
</script>

<style scoped>
.container {
  padding: 32rpx 32rpx 200rpx;
}
.guest {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;
}
.logo {
  font-size: 96rpx;
}
.welcome {
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin-top: 24rpx;
}
.desc {
  font-size: 26rpx;
  color: var(--text-3);
  margin: 12rpx 0 48rpx;
}
.btn {
  width: 100%;
  text-align: center;
  padding: 24rpx;
  border-radius: 999rpx;
  font-size: 30rpx;
  margin-bottom: 20rpx;
}
.btn.primary {
  background: var(--primary);
  color: #FFFFFF;
}
.btn.ghost {
  background: var(--card);
  color: var(--primary);
  border: 1rpx solid var(--primary);
}
.card {
  background: var(--card);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid var(--border);
}
.user-card {
  display: flex;
  align-items: center;
}
.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  font-size: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.user-info {
  margin-left: 24rpx;
}
.nickname {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: var(--text-1);
}
.account {
  display: block;
  font-size: 24rpx;
  color: var(--text-3);
  margin-top: 8rpx;
}
.stats-card {
  display: flex;
  justify-content: space-around;
  text-align: center;
}
.num {
  font-size: 40rpx;
  font-weight: 800;
  color: var(--primary);
}
.cap {
  font-size: 22rpx;
  color: var(--text-3);
  margin-top: 6rpx;
}
.card-title {
  display: block;
  font-size: 26rpx;
  color: var(--text-3);
  margin-bottom: 16rpx;
}
.theme-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 16rpx;
  border-radius: 16rpx;
  margin-bottom: 8rpx;
}
.theme-item.on {
  background: rgba(255, 122, 80, 0.10);
}
.theme-name {
  font-size: 28rpx;
  color: var(--text-1);
}
.swatch {
  width: 32rpx;
  height: 32rpx;
  border-radius: 10rpx;
}
.data-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.data-label {
  font-size: 28rpx;
  color: var(--text-1);
}
.data-tip {
  display: block;
  font-size: 22rpx;
  color: var(--text-3);
  margin-top: 12rpx;
}
</style>
