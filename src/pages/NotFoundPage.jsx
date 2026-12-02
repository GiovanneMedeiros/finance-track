import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f7faf8] text-slate-800 dark:bg-[#0b0e13] dark:text-slate-200">
      <header className="border-b border-slate-900/5 bg-white/80 dark:border-white/5 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/finance-track-icon.png" alt="" aria-hidden="true" className="h-8 w-8" />
            <span className="font-display text-base font-bold text-slate-900 dark:text-white">FinanceTrack</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-12 text-center">
        <div className="w-full max-w-xl rounded-3xl border border-slate-900/10 bg-white/70 p-10 dark:border-white/10 dark:bg-white/[0.04] sm:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700 dark:text-emerald-400">Erro 404</p>
          <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white sm:text-4xl">Página não encontrada</h1>
          <p className="mt-4 text-sm leading-6 text-[var(--text-secondary)]">
            O endereço que você abriu não existe ou foi movido. Volte ao início e continue de lá.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            <ArrowLeft size={16} /> Voltar ao início
          </Link>
          <p className="mt-6 text-xs text-[var(--text-secondary)]">
            Precisa de ajuda?{' '}
            <a href="mailto:financetrack.suporte@gmail.com" className="font-medium text-emerald-700 underline dark:text-emerald-400">
              financetrack.suporte@gmail.com
            </a>
          </p>
        </div>
      </main>
    </div>
  )
}
