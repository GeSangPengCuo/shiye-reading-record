<template>
  <text :class="['status-badge', status]">{{ label }}</text>
</template>

<script>
// 统一状态标签：在读 / 已读 / 想读，全应用复用
const LABELS = {
  reading: '在读',
  done: '已读',
  want: '想读'
}

export default {
  name: 'StatusBadge',
  props: {
    status: { type: String, default: 'reading' }
  },
  computed: {
    label() {
      return LABELS[this.status] || this.status
    }
  }
}
</script>

<style scoped>
.status-badge {
  display: inline-block;
  font-size: 20rpx;
  border-radius: 20rpx;
  padding: 4rpx 14rpx;
  margin-left: 12rpx;
}
.status-badge.reading {
  background: var(--primary);
  color: #FFFFFF;
}
.status-badge.done {
  background: rgba(115, 192, 160, 0.18);
  color: var(--success);
}
.status-badge.want {
  background: rgba(133, 149, 225, 0.16);
  color: var(--warning);
}
</style>
