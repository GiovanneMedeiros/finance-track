// Saldo exibido = saldo calculado (receitas - despesas) + ajuste manual.
// Sem ajuste (null), não há saldo manual.
export function displayedBalance(calculatedBalance, adjustment) {
  return adjustment == null ? null : roundCents(calculatedBalance + adjustment)
}

// Ajuste para que o saldo exibido seja `desired` neste momento.
export function adjustmentFor(desired, calculatedBalance) {
  return roundCents(desired - calculatedBalance)
}

function roundCents(value) {
  return Math.round(value * 100) / 100
}
