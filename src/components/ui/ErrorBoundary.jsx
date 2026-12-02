import { Component } from 'react'

import { reportError } from '@/services/errorReporter'
import { isChunkLoadError, reloadOnce } from '@/utils/chunkErrors'

// Evita a tela branca: se algo quebrar ao desenhar a página, mostra uma mensagem
// com botão para recarregar. Falha de carregamento de arquivo recarrega sozinha.
export class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    if (isChunkLoadError(error) && reloadOnce()) return
    console.error('[FinanceTrack] erro ao desenhar a página', error, info?.componentStack)
    void reportError(error)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center text-slate-900 dark:bg-slate-950 dark:text-white">
        <h1 className="text-2xl font-bold">Algo deu errado ao abrir esta página</h1>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-300">
          Seus dados estão seguros. Recarregue a página para continuar.
        </p>
        <button
          type="button"
          onClick={() => globalThis.location.reload()}
          className="rounded-full bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          Recarregar
        </button>
      </div>
    )
  }
}
