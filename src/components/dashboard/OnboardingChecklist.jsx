import { Check, FileUp, Plus, X } from 'lucide-react'

import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const DISMISS_KEY = 'finance-track:onboarding-dismissed'

// Guia do primeiro acesso: aparece só enquanto a conta não tem nenhuma transação.
export function OnboardingChecklist({ transactionCount, loading, onAddTransaction, onImport }) {
  const [dismissed, setDismissed] = useLocalStorage(DISMISS_KEY, false)

  if (loading || transactionCount > 0 || dismissed === true) return null

  const steps = [
    { done: true, title: 'Conta criada', text: 'Tudo certo, você já está dentro.' },
    {
      done: false,
      title: 'Lance seu primeiro gasto',
      text: 'Registre uma compra agora, ou importe o extrato do banco em CSV (com prévia antes de salvar).',
    },
    {
      done: false,
      title: 'Veja o painel ganhar vida',
      text: 'Saldo, receitas, despesas e gráficos por categoria aparecem sozinhos conforme você lança.',
    },
  ]

  return (
    <Card className="animated-enter relative overflow-hidden border-emerald-400/20 p-5 sm:p-6" strong>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dispensar o guia de primeiros passos"
        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-slate-900/[0.06] hover:text-slate-950 dark:hover:bg-white/[0.08] dark:hover:text-white"
      >
        <X size={16} />
      </button>

      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-700 dark:text-emerald-300">Primeiros passos</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">Vamos colocar o seu painel para funcionar</h2>

      <ol className="mt-5 space-y-4">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step.done
                  ? 'bg-emerald-500 text-white'
                  : 'border border-slate-900/15 text-[var(--text-secondary)] dark:border-white/20'
              }`}
            >
              {step.done ? <Check size={14} strokeWidth={3} /> : index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">{step.title}</p>
              <p className="mt-0.5 text-[13px] leading-5 text-[var(--text-secondary)]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button onClick={onAddTransaction}>
          <Plus size={16} /> Adicionar transação
        </Button>
        <Button variant="secondary" onClick={onImport}>
          <FileUp size={16} /> Importar extrato CSV
        </Button>
      </div>
    </Card>
  )
}
