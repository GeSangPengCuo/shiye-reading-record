Component({
  data: {
    selected: 0,
    tabs: [
      { path: '/pages/index/index', icon: '🏠', text: '首页' },
      { path: '/pages/book-list/book-list', icon: '📚', text: '书单' },
      { path: '/pages/stats/stats', icon: '📊', text: '统计' },
      { path: '/pages/profile/profile', icon: '👤', text: '我的' }
    ]
  },
  methods: {
    switchTab(e) {
      const index = Number(e.currentTarget.dataset.index)
      const item = this.data.tabs[index]
      wx.switchTab({ url: item.path })
    }
  }
})