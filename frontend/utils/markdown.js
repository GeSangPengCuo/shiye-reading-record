// 轻量 Markdown -> HTML（供 rich-text 渲染）
// 只支持助手实际会输出的语法：标题、粗体、行内代码、引用、列表、分隔线、段落。
// 全部使用内联样式，因为 rich-text 内部节点不吃 scoped CSS。

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inline(text) {
  let s = text
  s = s.replace(/\*\*([^*]+)\*\*/g, '<span style="font-weight:700">$1</span>')
  s = s.replace(/`([^`]+)`/g, '<span style="background:rgba(0,0,0,0.06);border-radius:4px;padding:0 4px;font-family:monospace">$1</span>')
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '$1')
  return s
}

const S = {
  p: 'margin:0 0 8px 0;line-height:1.65',
  h: 'margin:10px 0 6px 0;font-weight:700;font-size:1.05em;line-height:1.5',
  q: 'margin:6px 0;padding:4px 0 4px 10px;border-left:3px solid #ffcdb6;color:#8a6b4a;line-height:1.6',
  li: 'margin:2px 0 2px 4px;line-height:1.6',
  hr: 'border:none;border-top:1px dashed #e9dfd2;margin:12px 0',
  gap: 'height:6px'
}

export function mdToHtml(md) {
  if (!md) return ''
  const lines = escapeHtml(md).replace(/\r\n/g, '\n').split('\n')
  const out = []
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].replace(/\s+$/, '')
    const trimmed = line.trim()
    if (!trimmed) {
      out.push(`<div style="${S.gap}"></div>`)
      continue
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push(`<hr style="${S.hr}"/>`)
      continue
    }
    const h = trimmed.match(/^(#{1,5})\s+(.*)$/)
    if (h) {
      out.push(`<div style="${S.h}">${inline(h[2])}</div>`)
      continue
    }
    const q = trimmed.match(/^&gt;\s?(.*)$/)
    if (q) {
      out.push(`<div style="${S.q}">${inline(q[1])}</div>`)
      continue
    }
    const ul = trimmed.match(/^[-*•]\s+(.*)$/)
    if (ul) {
      out.push(`<div style="${S.li}">• ${inline(ul[1])}</div>`)
      continue
    }
    const ol = trimmed.match(/^(\d+)[.、)]\s+(.*)$/)
    if (ol) {
      out.push(`<div style="${S.li}">${ol[1]}. ${inline(ol[2])}</div>`)
      continue
    }
    out.push(`<div style="${S.p}">${inline(trimmed)}</div>`)
  }
  return out.join('')
}

export default { mdToHtml }
