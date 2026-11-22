import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, MessageSquarePlus, SendHorizonal, Sparkles, TrendingUp } from 'lucide-react'

import { AppShell } from '@/app/AppShell'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PremiumGate } from '@/components/ui/PremiumGate'
import { PremiumCheckoutModal } from '@/components/dashboard/PremiumCheckoutModal'
import { useCustomBalance } from '@/hooks/useCustomBalance'
import { useTransactions } from '@/hooks/useTransactions'
import { useUserPlan } from '@/hooks/useUserPlan'
import {
  listFinanceAiConversations,
  loadFinanceAiConversation,
  sendFinanceAiMessage,
} from '@/services/financeAiApi'
import {
  buildFinanceAiContext,
  buildQuickPrompts,
} from '@/services/financeAiService'
import { formatCurrency, formatLongDate } from '@/utils/formatters'

const starterMessages = [
  {
    role: 'assistant',
    content: 'Olá! Sou o Finance AI. Posso analisar seu fluxo, identificar padrões e recomendar ajustes baseados nos dados financeiros registrados.',
  },
]

export function FinanceAIPage({ onSignOut }) {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState(starterMessages)
  const [isProcessing, setIsProcessing] = useState(false)
  const [conversationId, setConversationId] = useState(null)
  const [conversations, setConversations] = useState([])
  const [chatError, setChatError] = useState('')
  const [historyLoading, setHistoryLoading] = useState(true)
  const [serviceReady, setServiceReady] = useState(false)
  const [showPremium, setShowPremium] = useState(false)

  const { transactions, summary } = useTransactions()
  const { customBalance } = useCustomBalance()
  const { profile, isPremium, loading: planLoading } = useUserPlan()

  const financeContext = useMemo(() => buildFinanceAiContext(transactions), [transactions])
  const quickPrompts = useMemo(() => buildQuickPrompts(), [])
  const balanceValue = customBalance != null ? customBalance : summary.balance
  const displayBalance = formatCurrency(balanceValue)

  const openConversation = useCallback(async (id) => {
    setHistoryLoading(true)
    setChatError('')
    try {
      const result = await loadFinanceAiConversation(id)
      setServiceReady(true)
      setConversationId(id)
      setMessages(result.messages?.length ? result.messages : starterMessages)
    } catch (error) {
      setServiceReady(false)
      setChatError(error.message)
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const refreshConversations = useCallback(async () => {
    const result = await listFinanceAiConversations()
    const items = Array.isArray(result.conversations) ? result.conversations : []
    setServiceReady(true)
    setConversations(items)
    return items
  }, [])

  useEffect(() => {
    // O histórico só é carregado para assinantes: a função recusa contas Free.
    if (!isPremium) return undefined

    let active = true
    listFinanceAiConversations()
      .then((result) => {
        if (!active) return
        const items = Array.isArray(result.conversations) ? result.conversations : []
        setConversations(items)
        if (items.length) {
          void openConversation(items[0].id)
        } else {
          setHistoryLoading(false)
        }
      })
      .catch((error) => {
        if (!active) return
        setServiceReady(false)
        setChatError(error.message)
        setHistoryLoading(false)
      })

    return () => {
      active = false
    }
  }, [openConversation, isPremium])

  const handleNewConversation = () => {
    setConversationId(null)
    setMessages(starterMessages)
    setDraft('')
    setChatError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const value = draft.trim()
    if (!value || isProcessing) return

    setMessages((current) => [...current, { role: 'user', content: value }])
    setDraft('')
    setIsProcessing(true)
    setChatError('')

    try {
      const result = await sendFinanceAiMessage({ message: value, conversationId })
      setServiceReady(true)
      setConversationId(result.conversationId)
      setMessages((current) => [...current, { role: 'assistant', content: result.message }])
      try {
        await refreshConversations()
      } catch (error) {
        setChatError(`A mensagem foi respondida, mas não foi possível atualizar o histórico: ${error.message}`)
      }
    } catch (error) {
      setMessages((current) => current.slice(0, -1))
      setServiceReady(false)
      setChatError(error.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const statusLabel = isPremium ? 'Premium ativo' : 'Plano Free'

  return (
    <AppShell
      sidebar={
        <Sidebar
          balanceLabel={displayBalance}
          formattedIncome={summary.formattedIncome}
          formattedExpense={summary.formattedExpense}
          plan={profile.plan}
          isPremium={isPremium}
          onOpenPremium={() => setShowPremium(true)}
          onOpenModal={() => {}}
          onEditBalance={() => {}}
          monthlyGoal={{ target: 1500, current: 930 }}
          onEditGoal={() => {}}
        />
      }
      header={
        <header className="panel border-slate-900/10 px-5 py-4 transition-colors duration-300 dark:border-white/10 sm:px-6 sm:py-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-emerald-700 dark:text-emerald-200">
                <Sparkles size={12} />
                Finance AI
              </div>

              <div>
                <h2 className="text-xl text-slate-950 dark:text-white sm:text-2xl">Assistente financeiro</h2>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  {formatLongDate(new Date())} · {statusLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium ${
                serviceReady
                  ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                  : 'border-amber-400/25 bg-amber-500/10 text-amber-800 dark:text-amber-200'
              }`}>
                <span className={`h-2 w-2 rounded-full ${serviceReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {!isPremium ? (planLoading ? 'Verificando plano' : 'Exclusivo Premium') : historyLoading ? 'Conectando' : serviceReady ? 'IA conectada' : 'Configuração necessária'}
              </span>

              {onSignOut ? (
                <Button variant="secondary" className="rounded-2xl border border-slate-900/10 dark:border-white/10" onClick={onSignOut}>
                  Sair
                </Button>
              ) : null}
            </div>
          </div>
        </header>
      }
    >
      {!isPremium ? (
        planLoading ? (
          <Card className="p-6 text-sm text-[var(--text-secondary)]">Verificando o seu plano...</Card>
        ) : (
          <PremiumGate
            isPremium={false}
            title="Finance AI é exclusivo Premium"
            description="Converse com um assistente que analisa as suas transações, aponta padrões de gasto e sugere ajustes no orçamento."
            onUpgrade={() => setShowPremium(true)}
          />
        )
      ) : (
      <div className="space-y-5 lg:space-y-6">
        <section className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_360px] xl:gap-6">
          <Card className="min-h-[520px] border-emerald-400/15 p-0 xl:min-h-[640px]" strong>
            <div className="flex items-center justify-between gap-4 border-b border-slate-900/10 px-5 py-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 p-1.5">
                  <img src="/finance-track-mark.svg" alt="" aria-hidden="true" className="h-full w-full" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Conversas</p>
                  <h3 className="text-lg text-slate-950 dark:text-white">Finance AI</h3>
                </div>
              </div>

              <Button
                variant="secondary"
                className="rounded-2xl border border-slate-900/10 dark:border-white/10"
                onClick={handleNewConversation}
                disabled={isProcessing}
              >
                <MessageSquarePlus size={15} />
                Nova conversa
              </Button>
            </div>

            {conversations.length > 0 ? (
              <div className="flex gap-2 overflow-x-auto border-b border-slate-900/10 px-5 py-3 dark:border-white/10">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => void openConversation(conversation.id)}
                    disabled={isProcessing || historyLoading}
                    className={`max-w-52 shrink-0 truncate rounded-xl border px-3 py-2 text-xs transition ${
                      conversation.id === conversationId
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-900/10 bg-slate-900/[0.03] text-[var(--text-secondary)] hover:border-emerald-300/40 dark:border-white/10 dark:bg-white/[0.03]'
                    }`}
                    title={conversation.title}
                  >
                    {conversation.title}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="min-h-[330px] space-y-4 p-5 sm:min-h-[420px]">
              {historyLoading ? (
                <p className="text-sm text-[var(--text-secondary)]">Carregando seu histórico...</p>
              ) : null}

              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === 'user'
                        ? 'bg-emerald-500 text-slate-950 shadow-[0_18px_38px_rgba(20,184,166,0.28)]'
                        : 'border border-slate-900/10 bg-slate-900/[0.03] text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200'
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {isProcessing ? (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.03] px-4 py-3 text-sm text-[var(--text-secondary)] dark:border-white/10 dark:bg-white/[0.04]">
                    Analisando seus dados financeiros...
                  </div>
                </div>
              ) : null}

              {chatError ? (
                <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
                  {chatError}
                </div>
              ) : null}
            </div>

            <form onSubmit={handleSubmit} className="border-t border-slate-900/10 p-5 dark:border-white/10">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <input
                  id="finance-ai-composer"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  maxLength={4000}
                  placeholder="Pergunte ao Finance AI sobre receitas, despesas ou metas..."
                  className="h-12 flex-1 rounded-2xl border border-slate-900/10 bg-white/80 px-4 text-sm text-slate-950 outline-none ring-0 placeholder:text-slate-400 focus:border-emerald-300 dark:border-white/10 dark:bg-slate-950/40 dark:text-white dark:placeholder:text-slate-400"
                />

                <Button type="submit" className="h-12 rounded-2xl" disabled={isProcessing || historyLoading}>
                  <SendHorizonal size={16} />
                  Enviar
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-5">
            <Card className="border-emerald-400/15 p-5" strong>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <TrendingUp size={18} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Resumo</p>
                  <h3 className="text-lg text-slate-950 dark:text-white">Resultado registrado</h3>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Receitas menos despesas</p>
                  <strong className="mt-2 block text-2xl text-slate-950 dark:text-white">{displayBalance}</strong>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                  <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Receitas</p>
                    <strong className="mt-2 block text-lg text-slate-950 dark:text-white">{summary.formattedIncome}</strong>
                  </div>

                  <div className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                    <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Despesas</p>
                    <strong className="mt-2 block text-lg text-slate-950 dark:text-white">{summary.formattedExpense}</strong>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-emerald-400/15 p-5" strong>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Sinais</p>
                  <h3 className="text-lg text-slate-950 dark:text-white">Alertas</h3>
                </div>
              </div>

              <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
                {financeContext.alerts.map((alert) => (
                  <li key={alert} className="flex items-start gap-2 rounded-2xl border border-slate-900/10 bg-slate-900/[0.04] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                    <span>{alert}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">Sugestões</p>
              <h3 className="mt-1 text-xl text-slate-950 dark:text-white">Perguntas relevantes</h3>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setDraft(prompt)}
                className="rounded-2xl border border-slate-900/10 bg-slate-900/[0.03] px-4 py-3 text-left text-sm text-slate-700 transition hover:border-emerald-300/50 hover:bg-emerald-500/5 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-3">
          {financeContext.insights.map((insight) => (
            <Card key={insight.title} className="border-emerald-400/15 p-5" strong>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-secondary)]">{insight.category}</p>
                  <h3 className="mt-2 text-lg text-slate-950 dark:text-white">{insight.title}</h3>
                </div>
                <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-200">
                  {insight.priority}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{insight.description}</p>

              <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)]">
                {insight.evidence.map((evidence) => (
                  <li key={evidence} className="rounded-xl border border-slate-900/10 bg-slate-900/[0.03] px-3 py-2 dark:border-white/10 dark:bg-white/[0.04]">
                    {evidence}
                  </li>
                ))}
              </ul>

              <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-sm text-emerald-700 dark:text-emerald-200">
                {insight.suggestedAction}
              </div>
            </Card>
          ))}
        </section>
      </div>
      )}

      <PremiumCheckoutModal open={showPremium} onClose={() => setShowPremium(false)} isPremium={isPremium} />
    </AppShell>
  )
}
