<template>
  <text class="app-icon" :style="{ fontSize: size + 'rpx', color: color }">{{ glyph }}</text>
</template>

<script>
// 轻量图标组件：先用字符图标占位，后续可替换为内联 SVG
const GLYPHS = {
  home: '🏠',
  book: '📚',
  stats: '📊',
  user: '👤',
  search: '🔍',
  plus: '➕',
  back: '←',
  down: '▾',
  check: '✓',
  clock: '🕐',
  note: '📝'
}

export default {
  name: 'AppIcon',
  props: {
    name: { type: String, default: 'book' },
    size: { type: Number, default: 28 },
    color: { type: String, default: 'var(--text-2)' }
  },
  computed: {
    glyph() {
      return GLYPHS[this.name] || '•'
    }
  }
}
</script>

<style scoped>
.app-icon {
  line-height: 1;
}
</style>
