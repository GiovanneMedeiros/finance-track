import { useState } from 'react'
import { KeyRound } from 'lucide-react'

import { AuthField } from '@/components/auth/AuthField'
import { PasswordStrength } from '@/components/auth/PasswordStrength'

const MIN_PASSWORD = 6

export function ResetPasswordPage({ onSubmit, onCancel }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (password.length < MIN_PASSWORD) nextErrors.password = `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`
    if (confirm !== password) nextErrors.confirm = 'As senhas não coincidem.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    const result = await onSubmit(password)
    setSaving(false)
    if (result?.error) setFormError(result.error)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f7faf8] text-slate-800 dark:bg-[#0b0e13] dark:text-slate-200">
      <header className="border-b border-slate-900/5 bg-white/80 dark:border-white/5 dark:bg-slate-950/60">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-4 sm:px-6">
          <span className="flex items-center gap-2.5">
            <img src="/finance-track-icon.png" alt="" aria-hidden="true" className="h-8 w-8" />
            <span className="font-display text-base font-bold text-slate-900 dark:text-white">FinanceTrack</span>
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-3xl border border-slate-900/10 bg-white/80 p-7 shadow-xl shadow-slate-900/5 dark:border-white/10 dark:bg-white/[0.04] sm:p-9"
        >
          <div className="space-y-2">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <KeyRound size={22} />
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Criar nova senha</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Escolha a nova senha da sua conta no FinanceTrack.</p>
          </div>

          <AuthField
            label="Nova senha"
            icon={KeyRound}
            type="password"
            autoComplete="new-password"
            placeholder={`Mínimo de ${MIN_PASSWORD} caracteres`}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          <PasswordStrength password={password} />
          <AuthField
            label="Confirmar nova senha"
            icon={KeyRound}
            type="password"
            autoComplete="new-password"
            placeholder="Repita a senha"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={errors.confirm}
          />

          {formError ? (
            <p role="alert" className="rounded-2xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              {formError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={saving}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 text-[15px] font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
          >
            {saving ? 'Salvando...' : 'Salvar nova senha'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full text-center text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            Cancelar e sair
          </button>
        </form>
      </main>
    </div>
  )
}
