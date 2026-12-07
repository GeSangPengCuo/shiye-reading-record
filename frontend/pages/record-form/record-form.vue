<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="title">{{ isEdit ? '编辑记录' : '添加记录' }}</text>

      <view class="field">
        <text class="label">阅读页数</text>
        <input class="input" type="number" v-model="pages" placeholder="输入本次阅读页数" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">阅读时长（分钟）</text>
        <input class="input" type="number" v-model="minutes" placeholder="输入阅读时长" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">日期</text>
        <picker mode="date" :value="date" @change="onDateChange">
          <view class="picker">{{ date }} ▾</view>
        </picker>
      </view>

      <view class="field">
        <text class="label">感想</text>
        <textarea class="textarea" v-model="note" placeholder="写点感想…" placeholder-class="ph"></textarea>
      </view>

      <view class="save-btn" @click="save">保存记录</view>
    </view>
  </view>
</template>

<script>
import recordService from '../../services/recordService.js'
import format from '../../utils/format.js'

export default {
  data() {
    return {
      bookId: null,
      recordId: null,
      pages: '',
      minutes: '',
      date: format.today(),
      note: ''
    }
  },
  computed: {
    isEdit() {
      return !!this.recordId
    }
  },
  onLoad(option) {
    this.bookId = option.bookId
    this.recordId = option.recordId || null
    this.loadRecord()
  },
  methods: {
    async loadRecord() {
      if (!this.recordId) return
      const records = await recordService.getRecords(this.bookId)
      const record = records.find((r) => String(r.id) === String(this.recordId))
      if (record) {
        this.pages = String(record.pages || '')
        this.minutes = String(record.minutes || '')
        this.date = record.date
        this.note = record.note || ''
      }
    },
    onDateChange(e) {
      this.date = e.detail.value
    },
    async save() {
      const pagesNum = Number(this.pages)
      if (!pagesNum || pagesNum <= 0) {
        uni.showToast({ title: '请填写有效页数', icon: 'none' })
        return
      }
      const data = {
        bookId: Number(this.bookId),
        pages: pagesNum,
        minutes: Number(this.minutes) || 0,
        date: this.date,
        note: this.note
      }
      if (this.isEdit) {
        await recordService.updateRecord(this.recordId, data)
      } else {
        await recordService.addRecord(data)
      }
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
  height: 180rpx;
}
.ph {
  color: var(--text-3);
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
