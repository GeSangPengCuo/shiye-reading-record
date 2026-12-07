<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="title">创建账号</text>

      <view class="field">
        <text class="label">账号</text>
        <input class="input" v-model="username" placeholder="输入账号" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">密码</text>
        <input class="input" type="password" v-model="password" placeholder="输入密码" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">选择头像</text>
        <view class="avatars">
          <view v-for="item in avatarOptions" :key="item" :class="['avatar-option', { on: avatar === item }]" @click="avatar = item">
            <text>{{ item }}</text>
          </view>
        </view>
      </view>

      <view class="field">
        <text class="label">确认密码</text>
        <input class="input" type="password" v-model="confirm" placeholder="再次输入密码" placeholder-class="ph" />
      </view>

      <view class="btn" @click="register">注册</view>
      <view class="link" @click="goLogin">已有账号？去登录</view>
    </view>
  </view>
</template>

<script>
import userService from '../../services/userService.js'

export default {
  data() {
    return {
      username: '',
      password: '',
      confirm: '',
      avatar: '📖',
      avatarOptions: ['📖', '🐱', '🌙', '☀️', '🍀', '🐰']
    }
  },
  methods: {
    async register() {
      if (this.password !== this.confirm) {
        uni.showToast({ title: '两次密码不一致', icon: 'none' })
        return
      }
      const result = await userService.register(this.username.trim(), this.password, this.avatar)
      if (!result.ok) {
        uni.showToast({ title: result.message, icon: 'none' })
        return
      }
      uni.showToast({ title: '注册成功，请登录', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    },
    goLogin() {
      uni.navigateBack()
    }
  }
}
</script>

<style scoped>
.container {
  padding: 60rpx 48rpx;
  display: flex;
  flex-direction: column;
}
.title {
  text-align: center;
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin-bottom: 48rpx;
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
.input {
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
.ph {
  color: var(--text-3);
}
.btn {
  background: var(--primary);
  color: #FFFFFF;
  text-align: center;
  border-radius: 999rpx;
  padding: 26rpx;
  font-size: 32rpx;
  font-weight: 700;
  margin-top: 12rpx;
}
.link {
  text-align: center;
  font-size: 26rpx;
  color: var(--primary);
  margin-top: 28rpx;
}
.avatars {
  display: flex;
  flex-wrap: wrap;
}
.avatar-option {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: var(--card);
  border: 2rpx solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  margin-bottom: 12rpx;
}
.avatar-option.on {
  border-color: var(--primary);
  background: rgba(255, 122, 80, 0.12);
}
.avatar-option text {
  font-size: 44rpx;
}
</style>
