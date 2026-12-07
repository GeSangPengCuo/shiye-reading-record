<script>
import store from './store/index.js'

export default {
  onLaunch() {
    // 启动时读取本地保存的用户与主题
    store.init()
  }
}
</script>

<style>
/* 全局基础样式与四套主题令牌 */
.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-1);
  box-sizing: border-box;
}

.theme-warm {
  --primary: #FF7A50;
  --primary-dark: #E85D3A;
  --bg: #FFF9F2;
  --card: #FFFFFF;
  --text-1: #222222;
  --text-2: #555555;
  --text-3: #999999;
  --success: #73C0A0;
  --warning: #8595E1;
  --border: #F0E8DE;
}

.theme-literary {
  --primary: #587766;
  --primary-dark: #44604F;
  --bg: #F5F2ED;
  --card: #FFFFFF;
  --text-1: #2C3330;
  --text-2: #56615B;
  --text-3: #8B857C;
  --success: #7BA98E;
  --warning: #C7B198;
  --border: #E8E2D8;
}

.theme-fresh {
  --primary: #86C19A;
  --primary-dark: #6CA783;
  --bg: #F7FBF8;
  --card: #FFFFFF;
  --text-1: #2C3A30;
  --text-2: #526158;
  --text-3: #7E8C82;
  --success: #6CB589;
  --warning: #A8D8EA;
  --border: #E4F0E8;
}

.theme-minimal {
  --primary: #4A4A4A;
  --primary-dark: #333333;
  --bg: #F8F8F8;
  --card: #FFFFFF;
  --text-1: #222222;
  --text-2: #555555;
  --text-3: #666666;
  --success: #7C7C7C;
  --warning: #9E9E9E;
  --border: #EAEAEA;
}
</style>
