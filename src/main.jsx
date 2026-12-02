import './utils/recoveryLink'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/500.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import './index.css'
import App from './App.jsx'
import { Analytics } from '@vercel/analytics/react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { initAnalytics } from './services/analytics'
import { installErrorReporting } from './services/errorReporter'
import { reloadOnce } from './utils/chunkErrors'

initAnalytics()
installErrorReporting()

// Um arquivo do app não carregou (site atualizado com a aba aberta): recarrega uma vez.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
    <Analytics />
  </StrictMode>,
)
