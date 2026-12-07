<template>
  <view :class="['tab-bar', themeClass]">
    <view
      v-for="(item, index) in tabs"
      :key="item.path"
      :class="['tab-item', { on: selected === index }]"
      @click="switchTab(index)"
    >
      <text class="tab-icon">{{ item.icon }}</text>
      <text class="tab-text">{{ item.text }}</text>
    </view>
  </view>
</template>

<script>
import store from '../store/index.js'

export default {
  name: 'CustomTabBar',
  data() {
    return {
      tabs: [
        { path: '/pages/index/index', icon: '🏠', text: '首页' },
        { path: '/pages/book-list/book-list', icon: '📚', text: '书单' },
        { path: '/pages/stats/stats', icon: '📊', text: '统计' },
        { path: '/pages/profile/profile', icon: '👤', text: '我的' }
      ]
    }
  },
  computed: {
    selected() {
      return store.state.selectedTab
    }
  },
  methods: {
    switchTab(index) {
      if (this.selected === index) return
      store.setSelectedTab(index)
      uni.switchTab({ url: this.tabs[index].path })
    }
  }
}
</script>

<style scoped>
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 140rpx;
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--card);
  border-top: 1rpx solid var(--border);
  display: flex;
  box-sizing: content-box;
  z-index: 999;
}
.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.tab-icon {
  font-size: 44rpx;
  line-height: 1.2;
}
.tab-text {
  font-size: 40rpx;
  line-height: 1.2;
  margin-top: 6rpx;
  color: var(--text-3);
}
.tab-item.on .tab-text {
  color: var(--primary);
  font-weight: 700;
}
</style>