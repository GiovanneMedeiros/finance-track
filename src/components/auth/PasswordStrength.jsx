import { getPasswordStrength } from '@/utils/passwordStrength'

const TONES = [
  { bar: 'bg-rose-500', text: 'text-rose-600 dark:text-rose-300' },
  { bar: 'bg-orange-500', text: 'text-orange-600 dark:text-orange-300' },
  { bar: 'bg-amber-500', text: 'text-amber-600 dark:text-amber-300' },
  { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-300' },
  { bar: 'bg-emerald-600', text: 'text-emerald-700 dark:text-emerald-300' },
]

export function PasswordStrength({ password }) {
  const strength = getPasswordStrength(password)
  if (strength.empty) return null

  const tone = TONES[strength.score]

  return (
    <div className="-mt-2 space-y-1.5" role="status" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              index < Math.max(strength.score, 1) ? tone.bar : 'bg-slate-900/10 dark:bg-white/10'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Senha <strong className={tone.text}>{strength.label.toLowerCase()}</strong>
        {strength.hint ? ` · ${strength.hint}` : ''}
      </p>
    </div>
  )
}
