import { Landmark, TrendingDown, TrendingUp } from 'lucide-react'

import { SummaryCard } from '@/components/dashboard/SummaryCard'

export function MetricsGrid({ summary, displayBalance }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <SummaryCard
        title="Saldo atual"
        value={displayBalance || summary.formattedBalance}
        accent="#34d399"
        icon={Landmark}
      />
      <SummaryCard
        title="Total de receitas"
        value={summary.formattedIncome}
        accent="#5eead4"
        icon={TrendingUp}
      />
      <SummaryCard
        title="Total de despesas"
        value={summary.formattedExpense}
        accent="#fb7185"
        icon={TrendingDown}
      />
    </div>
  )
}