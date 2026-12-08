<template>
  <view :class="['page', themeClass]">
    <view class="container">
      <text class="logo">📖</text>
      <text class="title">欢迎回到拾页</text>

      <view class="field">
        <text class="label">账号</text>
        <input class="input" v-model="username" placeholder="输入账号" placeholder-class="ph" />
      </view>

      <view class="field">
        <text class="label">密码</text>
        <input class="input" type="password" v-model="password" placeholder="输入密码" placeholder-class="ph" />
      </view>

      <view class="btn" @click="login">登录</view>
      <view class="link" @click="goRegister">没有账号？去注册</view>
    </view>
  </view>
</template>

<script>
import userService from '../../services/userService.js'
import store from '../../store/index.js'

export default {
  data() {
    return {
      username: '',
      password: ''
    }
  },
  methods: {
    async login() {
      const result = await userService.login(this.username.trim(), this.password)
      if (!result.ok) {
        uni.showToast({ title: result.message, icon: 'none' })
        return
      }
      store.setUser(result.user, result.token)
      uni.showToast({ title: '登录成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    },
    goRegister() {
      uni.navigateTo({ url: '/pages/register/register' })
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
.logo {
  text-align: center;
  font-size: 96rpx;
}
.title {
  text-align: center;
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-1);
  margin: 20rpx 0 48rpx;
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
</style>
