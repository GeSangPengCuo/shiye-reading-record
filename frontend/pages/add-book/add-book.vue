<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="title">添加书籍</text>

      <view class="field">
        <text class="label">书名</text>
        <input class="input" v-model="title" placeholder="输入书名" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">作者</text>
        <input class="input" v-model="author" placeholder="输入作者" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">分类</text>
        <picker :range="categories" @change="onCategoryChange">
          <view class="picker">{{ category }} ▾</view>
        </picker>
      </view>

      <view class="field">
        <text class="label">阅读状态</text>
        <view class="seg">
          <view v-for="item in statusList" :key="item.value" :class="['seg-item', { on: status === item.value }]" @click="status = item.value">
            <text>{{ item.label }}</text>
          </view>
        </view>
      </view>

      <view class="field">
        <text class="label">简介</text>
        <textarea class="textarea" v-model="summary" placeholder="写点书籍简介…" placeholder-class="ph"></textarea>
      </view>

      <view class="save-btn" @click="save">保存书籍</view>
    </view>
  </view>
</template>

<script>
import bookService from '../../services/bookService.js'

export default {
  data() {
    return {
      title: '',
      author: '',
      category: '文学',
      categories: ['文学', '历史', '科幻', '哲学', '心理', '其他'],
      status: 'reading',
      statusList: [
        { label: '在读', value: 'reading' },
        { label: '已读', value: 'done' },
        { label: '想读', value: 'want' }
      ],
      summary: ''
    }
  },
  methods: {
    onCategoryChange(e) {
      this.category = this.categories[e.detail.value]
    },
    async save() {
      if (!this.title.trim()) {
        uni.showToast({ title: '请填写书名', icon: 'none' })
        return
      }
      await bookService.addBook({
        title: this.title,
        author: this.author,
        category: this.category,
        cover: '',
        status: this.status,
        rating: 0,
        tags: [this.category],
        summary: this.summary
      })
      uni.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    }
  }
}
</script>

<style scoped>
.container {
  padding: 32rpx;
}
.title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin-bottom: 32rpx;
}
.field {
  margin-bottom: 28rpx;
}
.label {
  display: block;
  font-size: 26rpx;
  color: var(--text-2);
  margin-bottom: 12rpx;
}
.input,
.picker {
  width: 100%;
  box-sizing: border-box;
  height: 88rpx;
  line-height: 88rpx;
  background: var(--card);
  border: 1rpx solid var(--border);
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  color: var(--text-1);
}
.textarea {
  width: 100%;
  box-sizing: border-box;
  height: 180rpx;
  line-height: 1.6;
  background: var(--card);
  border: 1rpx solid var(--border);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  font-size: 28rpx;
  color: var(--text-1);
}
.textarea {
  height: 160rpx;
}
.ph {
  color: var(--text-3);
}
.seg {
  display: flex;
  background: var(--card);
  border: 1rpx solid var(--border);
  border-radius: 16rpx;
  padding: 8rpx;
}
.seg-item {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: var(--text-2);
  padding: 16rpx;
  border-radius: 12rpx;
}
.seg-item.on {
  background: var(--primary);
  color: #FFFFFF;
}
.save-btn {
  margin-top: 20rpx;
  background: var(--primary);
  color: #FFFFFF;
  text-align: center;
  border-radius: 999rpx;
  padding: 26rpx;
  font-size: 32rpx;
  font-weight: 700;
}
</style>
