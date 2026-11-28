import { Input } from '@/components/ui/Input'

function formatMoney(value) {
  if (value === '' || value == null) return ''
  const number = Number(value)
  if (!Number.isFinite(number)) return ''
  const cents = Math.round(Math.abs(number) * 100)
  return `${Math.floor(cents / 100).toLocaleString('pt-BR')},${String(cents % 100).padStart(2, '0')}`
}

export function parseMoneyInput(value) {
  const digits = String(value).replace(/\D/g, '')
  return digits ? String(Number(digits) / 100) : ''
}

export function MoneyInput({ value, onChange, ...props }) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      value={formatMoney(value)}
      onChange={(event) => {
        const nextValue = parseMoneyInput(event.target.value)
        onChange?.({ target: { value: nextValue } })
      }}
      autoComplete="off"
    />
  )
}
