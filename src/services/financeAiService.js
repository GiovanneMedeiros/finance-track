import { formatCurrency } from '@/utils/formatters'

const priorityRank = {
  Urgente: 4,
  Importante: 3,
  Atenção: 2,
  Informativo: 1,
}

function getPriorityForContext(categoryShare, balance) {
  if (balance < 0 || categoryShare >= 0.5) {
    return 'Urgente'
  }

  if (categoryShare >= 0.35 || balance < 0.15) {
    return 'Importante'
  }

  if (categoryShare >= 0.2) {
    return 'Atenção'
  }

  return 'Informativo'
}

export function buildFinanceAiContext(transactions = []) {
  const normalizedTransactions = Array.isArray(transactions) ? transactions : []
  const expenses = normalizedTransactions.filter((transaction) => transaction.type === 'expense')
  const income = normalizedTransactions.filter((transaction) => transaction.type === 'income')

  const totalIncome = income.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)
  const totalExpense = expenses.reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0)
  const balance = totalIncome - totalExpense

  const categories = expenses.reduce((accumulator, transaction) => {
    const category = transaction.category || 'Outros'
    accumulator[category] = (accumulator[category] || 0) + Number(transaction.amount || 0)
    return accumulator
  }, {})

  const highestCategoryEntry = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]
  const highestCategory = highestCategoryEntry ? highestCategoryEntry[0] : 'Outros'
  const highestCategoryValue = highestCategoryEntry ? highestCategoryEntry[1] : 0
  const categoryShare = totalExpense > 0 ? highestCategoryValue / totalExpense : 0
  const savingsOpportunity = highestCategoryValue > 0 ? highestCategoryValue * 0.2 : 0

  const insights = [
    {
      title: 'Gasto principal',
      description: highestCategoryValue > 0
        ? `${highestCategory} representa ${((categoryShare || 0) * 100).toFixed(0)}% do total de gastos do período.`
        : 'Ainda não há despesas suficientes para identificar o maior gasto do período.',
      category: 'Gastos',
      priority: getPriorityForContext(categoryShare, balance),
      evidence: [
        `Total gasto: ${formatCurrency(totalExpense)}`,
        `Categoria principal: ${highestCategory}`,
      ],
      period: 'Últimos 30 dias',
      status: 'ativo',
      suggestedAction: highestCategoryValue > 0 ? `Revisar ${highestCategory.toLowerCase()} e reduzir 20% no gasto.` : 'Registrar despesas para gerar análise mais precisa.',
      generatedAt: new Date().toISOString(),
    },
    {
      title: 'Fluxo de caixa',
      description: balance >= 0
        ? `Você fechou o período com superávit de ${formatCurrency(balance)}.`
        : `Você encerrou o período com déficit de ${formatCurrency(Math.abs(balance))}.`,
      category: 'Patrimônio',
      priority: balance >= 0 ? 'Informativo' : 'Atenção',
      evidence: [
        `Receitas: ${formatCurrency(totalIncome)}`,
        `Despesas: ${formatCurrency(totalExpense)}`,
      ],
      period: 'Período atual',
      status: 'ativo',
      suggestedAction: balance >= 0 ? 'Aumentar reserva ou investir parte do saldo.' : 'Reduzir despesas variáveis e revisar orçamento imediato.',
      generatedAt: new Date().toISOString(),
    },
    {
      title: 'Oportunidade de economia',
      description: savingsOpportunity > 0
        ? `Uma redução de 20% em ${highestCategory} poderia gerar ${formatCurrency(savingsOpportunity)} de economia mensal.`
        : 'Ainda não há base suficiente para recomendar cortes relevantes.',
      category: 'Economia',
      priority: savingsOpportunity > 0 ? 'Importante' : 'Informativo',
      evidence: [
        `Potencial de redução: ${formatCurrency(savingsOpportunity)}`,
        `Categoria foco: ${highestCategory}`,
      ],
      period: 'Próximo mês',
      status: 'ativo',
      suggestedAction: savingsOpportunity > 0 ? 'Reservar o valor economizado para metas ou caixa de emergência.' : 'Monitorar gastos e identificar padrões recorrentes.',
      generatedAt: new Date().toISOString(),
    },
  ]

  return {
    summary: {
      totalIncome,
      totalExpense,
      balance,
      formattedIncome: formatCurrency(totalIncome),
      formattedExpense: formatCurrency(totalExpense),
      formattedBalance: formatCurrency(balance),
    },
    insights: insights.sort((current, next) => priorityRank[next.priority] - priorityRank[current.priority]),
    highestCategory,
    highestCategoryValue,
    categoryShare,
    savingsOpportunity,
    alerts: [
      balance < 0 ? 'Fluxo de caixa negativo neste período.' : 'Fluxo de caixa saudável e estável.',
      categoryShare >= 0.35 ? `${highestCategory} está concentrando a maior parte do seu gasto.` : 'Distribuição de despesas relativamente equilibrada.',
    ],
  }
}

export function buildQuickPrompts() {
  return [
    'Quanto gastei este mês?',
    'Onde estou gastando mais?',
    'Como estão meus cartões?',
    'Quais faturas vencem em breve?',
    'Quanto consigo economizar?',
    'Como está meu patrimônio?',
    'Estou gastando mais que no mês passado?',
    'Me ajude a organizar meu orçamento.',
  ]
}
