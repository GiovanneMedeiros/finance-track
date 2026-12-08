import { categoryLabel } from '../constants/categories.js'
import { formatCurrency } from './formatters.js'

// Avisos do sino, calculados a partir dos dados da própria pessoa (nada é enviado a servidor).

const DAY_MS = 24 * 60 * 60 * 1000
const DUE_SOON_DAYS = 3
const STALE_DAYS = 7

function parseLocalDate(value) {
  if (typeof value !== 'string') return null
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function daysBetween(from, to) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS)
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function shortDate(date) {
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

function dueLabel(days) {
  if (days === 0) return 'vence hoje'
  if (days === 1) return 'vence amanhã'
  return `vence em ${days} dias`
}

export const NOTIFICATION_ANNOUNCEMENTS = [
  {
    id: 'announce:financetrack-ia',
    tone: 'info',
    title: 'FinanceTrack IA em breve',
    description: 'Estamos preparando um assistente Premium que analisa seus gastos. Em breve por aqui.',
    to: '/finance-ai',
  },
]

export function buildNotifications({
  transactions = [],
  invoices = [],
  budgets = [],
  isPremium = false,
  now = new Date(),
  announcements = NOTIFICATION_ANNOUNCEMENTS,
} = {}) {
  const items = []
  const today = startOfDay(now)

  for (const invoice of invoices) {
    if (invoice.status !== 'open') continue
    const due = parseLocalDate(invoice.due_date)
    if (!due) continue
    const days = daysBetween(today, due)
    const amount = formatCurrency(Number(invoice.amount) || 0)
    if (days < 0) {
      const late = Math.abs(days)
      items.push({
        id: `invoice:${invoice.id}:${invoice.due_date}`,
        tone: 'danger',
        title: 'Fatura vencida',
        description: `${amount} venceu em ${shortDate(due)} (há ${late} ${late === 1 ? 'dia' : 'dias'}).`,
        to: '/invoices',
      })
    } else if (days <= DUE_SOON_DAYS) {
      items.push({
        id: `invoice:${invoice.id}:${invoice.due_date}`,
        tone: 'warning',
        title: `Fatura ${dueLabel(days)}`,
        description: `${amount} com vencimento em ${shortDate(due)}.`,
        to: '/invoices',
      })
    }
  }

  if (isPremium && budgets.length > 0) {
    const month = monthKey(now)
    const spent = {}
    for (const item of transactions) {
      if (item.type === 'expense' && item.date?.startsWith(month)) {
        spent[item.category] = (spent[item.category] || 0) + Number(item.amount)
      }
    }
    for (const budget of budgets) {
      const limit = Number(budget.amount)
      if (!(limit > 0)) continue
      const used = spent[budget.category] || 0
      const percent = (used / limit) * 100
      if (percent >= 100) {
        items.push({
          id: `budget:${budget.category}:${month}:over`,
          tone: 'danger',
          title: `Orçamento de ${categoryLabel(budget.category)} estourado`,
          description: `Você gastou ${formatCurrency(used)} de um limite de ${formatCurrency(limit)}.`,
          to: '/planning',
        })
      } else if (percent >= 80) {
        items.push({
          id: `budget:${budget.category}:${month}:near`,
          tone: 'warning',
          title: `${categoryLabel(budget.category)} chegou a ${Math.floor(percent)}% do limite`,
          description: `Gasto de ${formatCurrency(used)} em um limite de ${formatCurrency(limit)}.`,
          to: '/planning',
        })
      }
    }
  }

  if (transactions.length === 0) {
    items.push({
      id: 'activity:first',
      tone: 'info',
      title: 'Registre seu primeiro gasto',
      description: 'Lance uma compra ou importe um extrato em CSV para ver o painel funcionando.',
      to: '/transactions',
    })
  } else {
    const dates = transactions.map((item) => parseLocalDate(item.date)).filter(Boolean)
    if (dates.length > 0) {
      const last = new Date(Math.max(...dates.map((date) => date.getTime())))
      const days = daysBetween(last, today)
      if (days >= STALE_DAYS) {
        items.push({
          id: `activity:stale:${last.toISOString().slice(0, 10)}`,
          tone: 'info',
          title: `Faz ${days} dias que você não lança nada`,
          description: 'Mantenha o painel em dia para saber quanto já gastou antes da fatura chegar.',
          to: '/transactions',
        })
      }
    }
  }

  return [...items, ...announcements]
}
