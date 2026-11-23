// Aplica o tema salvo antes da página aparecer (evita piscar claro/escuro).
(() => {
  const storageKey = 'finance-track:theme'
  const storedTheme = window.localStorage.getItem(storageKey)
  const theme =
    storedTheme === 'light' || storedTheme === 'dark'
      ? storedTheme
      : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'

  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
})()
