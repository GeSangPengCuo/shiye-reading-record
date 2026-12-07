<template>
  <view v-if="visible" class="mask" @click="handleCancel">
    <view class="dialog" @click.stop>
      <text class="title">{{ title }}</text>
      <text class="content">{{ content }}</text>
      <view class="actions">
        <view class="btn cancel" @click="handleCancel">取消</view>
        <view class="btn confirm" @click="handleConfirm">确定</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'ConfirmDialog',
  props: {
    visible: { type: Boolean, default: false },
    title: { type: String, default: '提示' },
    content: { type: String, default: '确定要执行该操作吗？' }
  },
  methods: {
    handleCancel() {
      this.$emit('cancel')
    },
    handleConfirm() {
      this.$emit('confirm')
    }
  }
}
</script>

<style scoped>
.mask {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.dialog {
  width: 560rpx;
  background: var(--card);
  border-radius: 28rpx;
  padding: 40rpx 32rpx;
}
.title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: var(--text-1);
}
.content {
  display: block;
  font-size: 28rpx;
  color: var(--text-2);
  margin-top: 20rpx;
}
.actions {
  display: flex;
  margin-top: 40rpx;
}
.btn {
  flex: 1;
  text-align: center;
  font-size: 30rpx;
  padding: 20rpx 0;
  border-radius: 999rpx;
}
.cancel {
  color: var(--text-2);
  background: var(--bg);
  margin-right: 16rpx;
}
.confirm {
  color: #FFFFFF;
  background: var(--primary);
  margin-left: 16rpx;
}
</style>
