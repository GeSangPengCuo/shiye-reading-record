<template>
  <view class="empty-state">
    <text class="emoji">🔎</text>
    <text class="text">{{ text }}</text>
    <text v-if="actionText" class="action" @click="handleAction">{{ actionText }}</text>
  </view>
</template>

<script>
export default {
  name: 'EmptyState',
  props: {
    text: { type: String, default: '暂无数据' },
    actionText: { type: String, default: '' }
  },
  methods: {
    handleAction() {
      this.$emit('action')
    }
  }
}
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 0;
}
.emoji {
  font-size: 80rpx;
}
.text {
  font-size: 26rpx;
  color: var(--text-3);
  margin-top: 20rpx;
}
.action {
  font-size: 26rpx;
  color: var(--primary);
  margin-top: 16rpx;
}
</style>
