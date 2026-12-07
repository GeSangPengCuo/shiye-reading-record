<template>
  <view class="book-card" @click="handleClick">
    <view class="cover" :style="{ background: coverBg }">
      <text class="cover-text">{{ firstChar }}</text>
    </view>
    <view class="info">
      <view class="title-row">
        <text class="title">{{ book.title }}</text>
        <status-badge :status="book.status"></status-badge>
      </view>
      <text class="author">{{ book.author }}</text>
      <text class="rating" v-if="book.rating">评分 {{ book.rating }}</text>
    </view>
  </view>
</template>

<script>
import StatusBadge from './StatusBadge.vue'

const PALETTES = [
  'linear-gradient(135deg, #FFB199, #FF7A50)',
  'linear-gradient(135deg, #8ED1B4, #73C0A0)',
  'linear-gradient(135deg, #9AB0E8, #8595E1)'
]

export default {
  name: 'BookCard',
  components: { StatusBadge },
  props: {
    book: { type: Object, default: () => ({}) }
  },
  computed: {
    firstChar() {
      return (this.book.title || '书').slice(0, 1)
    },
    coverBg() {
      const index = Number(this.book.id || 0) % PALETTES.length
      return PALETTES[index]
    }
  },
  methods: {
    handleClick() {
      this.$emit('click', this.book)
    }
  }
}
</script>

<style scoped>
.book-card {
  display: flex;
  background: var(--card);
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
  border: 1rpx solid var(--border);
}
.cover {
  width: 120rpx;
  height: 160rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.cover-text {
  color: #FFFFFF;
  font-size: 44rpx;
  font-weight: 700;
}
.info {
  flex: 1;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.title-row {
  display: flex;
  align-items: center;
}
.title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-1);
}
.author {
  font-size: 24rpx;
  color: var(--text-3);
  margin-top: 10rpx;
}
.rating {
  font-size: 24rpx;
  color: var(--text-2);
  margin-top: 8rpx;
}
</style>
