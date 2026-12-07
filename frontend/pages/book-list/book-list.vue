<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <view class="topbar">
        <view class="search-box">
          <input class="search-input" v-model="keyword" placeholder="搜索书名 / 作者" placeholder-class="ph" />
        </view>
        <view class="add-btn" @click="goAddBook">
          <text>＋</text>
        </view>
      </view>

      <view class="chips">
        <view v-for="item in filters" :key="item.value" :class="['chip', { on: statusFilter === item.value }]" @click="setFilter(item.value)">
          <text>{{ item.label }}</text>
        </view>
      </view>

      <book-card v-for="book in filteredBooks" :key="book.id" :book="book" @click="goDetail"></book-card>

      <empty-state v-if="filteredBooks.length === 0" text="没有找到匹配的书籍" action-text="添加一本书" @action="goAddBook"></empty-state>
    </view>
  </view>
</template>

<script>
import store from '../../store/index.js'
import bookService from '../../services/bookService.js'
import BookCard from '../../components/BookCard.vue'
import EmptyState from '../../components/EmptyState.vue'

export default {
  components: { BookCard, EmptyState },
  data() {
    return {
      keyword: '',
      statusFilter: 'all',
      books: [],
      filters: [
        { label: '全部', value: 'all' },
        { label: '在读', value: 'reading' },
        { label: '已读', value: 'done' },
        { label: '想读', value: 'want' }
      ]
    }
  },
  computed: {
    filteredBooks() {
      const kw = this.keyword.trim().toLowerCase()
      return this.books.filter((book) => {
        const matchStatus = this.statusFilter === 'all' || book.status === this.statusFilter
        const matchKeyword = !kw || book.title.toLowerCase().includes(kw) || book.author.toLowerCase().includes(kw)
        return matchStatus && matchKeyword
      })
    }
  },
  onShow() {
    store.setSelectedTab(1)
    // #ifdef MP-WEIXIN
    const scope = this.$scope
    if (scope && typeof scope.getTabBar === 'function') {
      const tabBar = scope.getTabBar()
      if (tabBar) tabBar.setData({ selected: 1 })
    }
    // #endif
    this.loadData()

  },
  methods: {
    async loadData() {
      this.books = await bookService.getBooks()
    },
    setFilter(value) {
      this.statusFilter = value
    },
    goDetail(book) {
      uni.navigateTo({ url: '/pages/book-detail/book-detail?id=' + book.id })
    },
    goAddBook() {
      uni.navigateTo({ url: '/pages/add-book/add-book' })
    }
  }
}
</script>

<style scoped>
.container {
  padding: 24rpx 32rpx 200rpx;
}
.topbar {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}
.search-box {
  flex: 1;
  background: var(--card);
  border-radius: 999rpx;
  border: 1rpx solid var(--border);
  padding: 0 24rpx;
}
.search-input {
  height: 72rpx;
  font-size: 28rpx;
  color: var(--text-1);
}
.ph {
  color: var(--text-3);
}
.add-btn {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: var(--primary);
  color: #FFFFFF;
  font-size: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 16rpx;
}
.chips {
  display: flex;
  margin-bottom: 24rpx;
}
.chip {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: var(--card);
  border: 1rpx solid var(--border);
  margin-right: 16rpx;
  font-size: 24rpx;
  color: var(--text-2);
}
.chip.on {
  background: var(--primary);
  color: #FFFFFF;
  border-color: var(--primary);
}
</style>
