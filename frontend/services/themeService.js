import themes from '../theme/themes.js'
import store from '../store/index.js'

function getThemes() {
  return themes
}

function setTheme(key) {
  store.setTheme(key)
}

export default { getThemes, setTheme }
