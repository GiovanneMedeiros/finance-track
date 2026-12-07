import { forwardRef, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Lock, Mail, MailCheck, RefreshCw, ShieldCheck, User, UserPlus } from 'lucide-react'

import { AuthField } from '@/components/auth/AuthField'
import { PasswordStrength } from '@/components/auth/PasswordStrength'

const MotionDiv = motion.div
const MotionButton = motion.button

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 6

const copy = {
  login: {
    icon: Lock,
    title: 'Bem-vindo de volta',
    subtitle: 'Entre para ver seus cartões, faturas e metas.',
    submit: 'Entrar',
    submitting: 'Entrando...',
  },
  register: {
    icon: UserPlus,
    title: 'Crie sua conta grátis',
    subtitle: 'Leva menos de um minuto. Sem cartão de crédito.',
    submit: 'Criar conta',
    submitting: 'Criando conta...',
  },
  forgot: {
    icon: MailCheck,
    title: 'Recuperar senha',
    subtitle: 'Informe seu e-mail e enviaremos um link para criar uma nova senha.',
    submit: 'Enviar link',
    submitting: 'Enviando...',
  },
}

const GOOGLE_ENABLED = import.meta.env.VITE_ENABLE_GOOGLE_AUTH === 'true'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

const RESEND_COOLDOWN = 60

// Depois do cadastro: deixa claro o que fazer em seguida e permite reenviar o link.
function CheckEmailCard({ email, isSubmitting, onResend, onLogin }) {
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN)
  const [note, setNote] = useState('')
  const [failure, setFailure] = useState('')

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const resend = async () => {
    setNote('')
    setFailure('')
    const outcome = await onResend()
    if (outcome?.error) {
      setFailure(outcome.error)
      return
    }
    setNote('Novo link enviado. Veja também Spam e Promoções.')
    setCooldown(RESEND_COOLDOWN)
  }

  return (
    <div className="space-y-5" role="status">
      <div className="rounded-2xl border border-emerald-300/60 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-950/30 dark:text-emerald-100">
        <p className="flex items-center gap-2 font-semibold">
          <MailCheck size={18} className="shrink-0" />
          Falta só confirmar seu e-mail
        </p>
        <p className="mt-2">
          Enviamos um link para <strong className="break-all">{email}</strong>.
        </p>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          <li>Abra seu e-mail agora.</li>
          <li>Não achou? Veja <strong>Spam</strong> e <strong>Promoções</strong>.</li>
          <li>Toque em <strong>Confirmar meu e-mail</strong> para entrar.</li>
        </ol>
      </div>
      {note ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{note}</p> : null}
      {failure ? <p role="alert" className="text-sm text-rose-600">{failure}</p> : null}
      <button
        type="button"
        disabled={isSubmitting || cooldown > 0}
        onClick={() => void resend()}
        className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <RefreshCw size={16} />
        {cooldown > 0 ? `Reenviar e-mail em ${cooldown}s` : 'Reenviar e-mail'}
      </button>
      <button
        type="button"
        onClick={onLogin}
        className="inline-flex h-13 w-full items-center justify-center rounded-2xl border border-slate-900/10 bg-white/60 text-sm font-semibold text-slate-800 transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
      >
        Já confirmei: ir para o login
      </button>
    </div>
  )
}

const emptyValues = { name: '', email: '', password: '', confirmPassword: '' }

function validate(mode, values) {
  const errors = {}
  const email = values.email.trim()

  if (mode === 'register' && values.name.trim().length < 2) errors.name = 'Informe seu nome.'
  if (!email) errors.email = 'Informe seu e-mail.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Este e-mail não parece válido.'

  if (mode !== 'forgot') {
    if (!values.password) errors.password = 'Informe sua senha.'
    else if (mode === 'register' && values.password.length < MIN_PASSWORD) {
      errors.password = `A senha precisa ter pelo menos ${MIN_PASSWORD} caracteres.`
    }
  }

  if (mode === 'register' && values.confirmPassword !== values.password) {
    errors.confirmPassword = 'As senhas não coincidem.'
  }

  return errors
}

export const AuthFormPanel = forwardRef(function AuthFormPanel(
  { mode, onModeChange, onSubmit, emailInputRef, highlight, authError, isSubmitting },
  ref,
) {
  const [values, setValues] = useState(emptyValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [result, setResult] = useState(null)
  const [acceptedLegal, setAcceptedLegal] = useState(false)

  const text = copy[mode]
  const HeaderIcon = text.icon
  const message = result?.error || (result ? null : authError)

  const changeMode = (nextMode) => {
    setFieldErrors({})
    setResult(null)
    setAcceptedLegal(false)
    setValues((current) => ({ ...current, password: '', confirmPassword: '' }))
    onModeChange(nextMode)
  }

  const updateField = (field) => (event) => {
    const { value } = event.target
    setValues((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
    if (result?.error) setResult(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const errors = validate(mode, values)
    if (mode === 'register' && !acceptedLegal) errors.legal = 'Aceite os Termos de Uso e a Política de Privacidade para continuar.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setResult(null)
    const payload = { email: values.email.trim(), password: values.password }
    if (mode === 'register') payload.name = values.name.trim()

    const outcome = await onSubmit({ type: mode, values: payload })
    if (outcome?.error || outcome?.success) setResult(outcome)
  }

  return (
    <div ref={ref} className="relative">
      <div className={`relative overflow-hidden rounded-[30px] border bg-white p-6 transition-colors duration-500 dark:bg-slate-950 ${highlight ? 'border-emerald-500' : 'border-slate-900/10 dark:border-white/10'}  shadow-[0_40px_100px_-30px_rgba(15,23,42,0.35)] dark:shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] sm:p-8`}>

        <AnimatePresence mode="wait" initial={false}>
          <MotionDiv
            key={mode}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
            className="relative space-y-6"
          >
            {mode !== 'login' ? (
              <button
                type="button"
                onClick={() => changeMode('login')}
                className="-mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <ArrowLeft size={15} />
                Voltar para o login
              </button>
            ) : null}

            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <HeaderIcon size={20} />
              </div>
              <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white sm:text-[1.75rem]">{text.title}</h2>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{text.subtitle}</p>
            </div>

            {result?.success && mode === 'register' ? (
              <CheckEmailCard
                email={values.email.trim()}
                isSubmitting={isSubmitting}
                onResend={() => onSubmit({ type: 'resend', values: { email: values.email.trim() } })}
                onLogin={() => changeMode('login')}
              />
            ) : result?.success ? (
              <div className="space-y-5">
                <div
                  role="status"
                  className="flex gap-3 rounded-2xl border border-emerald-300/60 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/30 dark:text-emerald-200"
                >
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                  <span>{result.success}</span>
                </div>
                <button
                  type="button"
                  onClick={() => changeMode('login')}
                  className="inline-flex h-13 w-full items-center justify-center rounded-2xl border border-slate-900/10 bg-white/60 text-sm font-semibold text-slate-800 transition hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                >
                  Ir para o login
                </button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit} noValidate>
                {GOOGLE_ENABLED && mode !== 'forgot' ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={async () => {
                        const outcome = await onSubmit({ type: 'google', values: {} })
                        if (outcome?.error) setResult(outcome)
                      }}
                      className={`inline-flex h-13 w-full items-center justify-center gap-3 rounded-2xl border bg-white text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08] ${mode === 'register' ? 'border-emerald-500/50 shadow-[0_8px_24px_-12px_rgba(16,185,129,0.55)] dark:border-emerald-400/40' : 'border-slate-900/10 dark:border-white/10'}`}
                    >
                      <GoogleIcon />
                      {mode === 'register' ? 'Cadastrar com Google' : 'Entrar com Google'}
                    </button>
                    {mode === 'register' ? (
                      <p className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Mais rápido: entra na hora, sem confirmar e-mail.
                      </p>
                    ) : null}
                    {mode === 'register' ? (
                      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                        Ao continuar com o Google, você aceita os{' '}
                        <Link to="/termos" className="underline">Termos de Uso</Link> e a{' '}
                        <Link to="/privacidade" className="underline">Política de Privacidade</Link>.
                      </p>
                    ) : null}
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="h-px flex-1 bg-slate-900/10 dark:bg-white/10" />
                      ou use seu e-mail
                      <span className="h-px flex-1 bg-slate-900/10 dark:bg-white/10" />
                    </div>
                  </div>
                ) : null}
                {mode === 'register' ? (
                  <AuthField
                    label="Nome"
                    icon={User}
                    autoComplete="name"
                    placeholder="Como podemos te chamar?"
                    delay={0.04}
                    value={values.name}
                    onChange={updateField('name')}
                    error={fieldErrors.name}
                  />
                ) : null}

                {mode === 'register' ? (
                  <div>
                    <label className="flex items-start gap-2.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={acceptedLegal}
                        onChange={(event) => {
                          setAcceptedLegal(event.target.checked)
                          setFieldErrors((current) => ({ ...current, legal: undefined }))
                        }}
                        className="mt-1 h-4 w-4 shrink-0 accent-emerald-600"
                      />
                      <span>
                        Li e aceito os{' '}
                        <Link to="/termos" target="_blank" className="font-medium underline">Termos de Uso</Link>
                        {' '}e a{' '}
                        <Link to="/privacidade" target="_blank" className="font-medium underline">Política de Privacidade</Link>.
                      </span>
                    </label>
                    {fieldErrors.legal ? <p role="alert" className="mt-1 text-xs text-rose-600">{fieldErrors.legal}</p> : null}
                  </div>
                ) : null}

                <AuthField
                  label="E-mail"
                  icon={Mail}
                  type="email"
                  autoComplete="email"
                  placeholder="voce@email.com"
                  delay={0.08}
                  value={values.email}
                  onChange={updateField('email')}
                  inputRef={emailInputRef}
                  error={fieldErrors.email}
                />

                {mode !== 'forgot' ? (
                  <AuthField
                    label="Senha"
                    icon={KeyRound}
                    type="password"
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    placeholder={mode === 'register' ? `Mínimo de ${MIN_PASSWORD} caracteres` : 'Digite sua senha'}
                    delay={0.14}
                    value={values.password}
                    onChange={updateField('password')}
                    error={fieldErrors.password}
                    trailing={
                      mode === 'login' ? (
                        <button
                          type="button"
                          onClick={() => changeMode('forgot')}
                          className="text-sm font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400"
                        >
                          Esqueci a senha
                        </button>
                      ) : null
                    }
                  />
                ) : null}

                {mode === 'register' ? <PasswordStrength password={values.password} /> : null}

                {mode === 'register' ? (
                  <AuthField
                    label="Confirmar senha"
                    icon={KeyRound}
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repita a senha"
                    delay={0.18}
                    value={values.confirmPassword}
                    onChange={updateField('confirmPassword')}
                    error={fieldErrors.confirmPassword}
                  />
                ) : null}

                {message ? (
                  <MotionDiv
                    role="alert"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-rose-300/50 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-950/30 dark:text-rose-200"
                  >
                    {message}
                    {result?.canResend ? (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={async () => {
                          const outcome = await onSubmit({ type: 'resend', values: { email: values.email.trim() } })
                          if (outcome?.error || outcome?.success) setResult(outcome)
                        }}
                        className="mt-2 block font-semibold underline underline-offset-2 disabled:opacity-60"
                      >
                        Reenviar e-mail de confirmação
                      </button>
                    ) : null}
                  </MotionDiv>
                ) : null}

                <div className="space-y-3">
                  <MotionButton
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative inline-flex h-13 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-emerald-600 hover:bg-emerald-700 transition-colors text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : null}
                    {isSubmitting ? text.submitting : text.submit}
                    {!isSubmitting ? <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" /> : null}
                  </MotionButton>

                  {mode === 'login' ? (
                    <p className="pt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                      Ainda não tem conta?{' '}
                      <button
                        type="button"
                        onClick={() => changeMode('register')}
                        className="font-semibold text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400"
                      >
                        Criar conta grátis
                      </button>
                    </p>
                  ) : null}

                  {mode === 'register' ? (
                    <p className="pt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                      Já tem conta?{' '}
                      <button
                        type="button"
                        onClick={() => changeMode('login')}
                        className="font-semibold text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400"
                      >
                        Entrar
                      </button>
                    </p>
                  ) : null}
                </div>
              </form>
            )}

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck size={14} className="text-emerald-500" />
              Dados protegidos com criptografia
            </div>
          </MotionDiv>
        </AnimatePresence>
      </div>
    </div>
  )
})
