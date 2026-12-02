import { useState } from 'react'

import { PremiumCheckoutModal } from '@/components/dashboard/PremiumCheckoutModal'
import { Card } from '@/components/ui/Card'
import { PremiumGate } from '@/components/ui/PremiumGate'

// Mostra o conteúdo só para assinantes Premium. Quem está no plano Free vê o aviso
// com o botão de assinar (e nada do conteúdo é montado).
export function PremiumFeature({ isPremium, loading = false, title, description, children }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  if (loading) {
    return <Card className="p-6 text-sm text-[var(--text-secondary)]">Verificando o seu plano...</Card>
  }

  if (isPremium) return <>{children}</>

  return (
    <>
      <PremiumGate
        isPremium={false}
        title={title}
        description={description}
        onUpgrade={() => setCheckoutOpen(true)}
      />
      <PremiumCheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} isPremium={false} />
    </>
  )
}
