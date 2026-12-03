import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'

import { useSupabaseAuth } from '@/hooks/useSupabaseAuth'
import { isEmailNotConfirmed, translateAuthError } from '@/utils/authErrors'
import { isSupabaseConfigured } from '@/services/supabaseClient'
import { AnalyticsConsent } from '@/components/ui/AnalyticsConsent'
import { FinanceDataProvider } from '@/context/FinanceDataProvider'
import { RouteMeta } from '@/components/RouteMeta'
import { isKnownPath } from '@/utils/routeMeta'
import { initialAuthLink } from '@/utils/recoveryLink'

const AuthPage = lazy(() => import('@/pages/AuthPage').then((module) => ({ default: module.AuthPage })))
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const TransactionsPage = lazy(() => import('@/pages/TransactionsPage').then((module) => ({ default: module.TransactionsPage })))
const CategoriesPage = lazy(() => import('@/pages/CategoriesPage').then((module) => ({ default: module.CategoriesPage })))
const CardsPage = lazy(() => import('@/pages/CardsPage').then((module) => ({ default: module.CardsPage })))
const InvoicesPage = lazy(() => import('@/pages/InvoicesPage').then((module) => ({ default: module.InvoicesPage })))
const PlanningPage = lazy(() => import('@/pages/PlanningPage').then((module) => ({ default: module.PlanningPage })))
const GoalsPage = lazy(() => import('@/pages/GoalsPage').then((module) => ({ default: module.GoalsPage })))
const ReportsPage = lazy(() => import('@/pages/ReportsPage').then((module) => ({ default: module.ReportsPage })))
const ImportsPage = lazy(() => import('@/pages/ImportsPage').then((module) => ({ default: module.ImportsPage })))
const FinanceAIComingSoonPage = lazy(() => import('@/pages/FinanceAIComingSoonPage').then((module) => ({ default: module.FinanceAIComingSoonPage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((module) => ({ default: module.SettingsPage })))
const PrivacyPage = lazy(() => import('@/pages/LegalPage').then((module) => ({ default: module.PrivacyPage })))
const TermsPage = lazy(() => import('@/pages/LegalPage').then((module) => ({ default: module.TermsPage })))
const RefundPage = lazy(() => import('@/pages/LegalPage').then((module) => ({ default: module.RefundPage })))
const ResetPasswordPage = lazy(() => import('@/pages/ResetPasswordPage').then((module) => ({ default: module.ResetPasswordPage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })))

// Baixa o painel em segundo plano enquanto a pessoa está no login/cadastro: ao
// entrar, o arquivo já está no navegador (sem tela de carregamento nem falha).
function usePrefetchDashboard(enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    const run = () => { import('@/pages/DashboardPage').catch(() => {}) }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(run, 2000)
    return () => window.clearTimeout(id)
  }, [enabled])
}

function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      Carregando página...
    </div>
  )
}

// Quem não está logado e abre um endereço do app vê a tela de entrada; endereços que não
// existem mostram a página 404.
function LoggedOutFallback({ children }) {
  const { pathname } = useLocation()
  return isKnownPath(pathname) ? children : <NotFoundPage />
}

function App() {
  const { user, loading, signIn, signUp, signOut, resetPassword, resendConfirmation, signInWithGoogle, updatePassword, cancelRecovery, recovering, error: authError } = useSupabaseAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  usePrefetchDashboard(!user && !loading)

  // Returns { error } or { success } so the form can show the outcome in place.
  const handleAuthenticate = async ({ type, values }) => {
    if (!isSupabaseConfigured) {
      return { error: 'O acesso ainda não está configurado. Defina as variáveis do Supabase no ambiente de produção.' }
    }

    setIsSubmitting(true)

    try {
      if (type === 'register') {
        const result = await signUp(values)
        if (result.error) return { error: translateAuthError(result.error) }
        if (result.needsConfirmation) {
          return { success: `Conta criada! Enviamos um link de confirmação para ${values.email}. Se não aparecer em alguns minutos, veja a caixa de spam.` }
        }
        return {}
      }

      if (type === 'google') {
        const result = await signInWithGoogle()
        // Sem erro, o navegador já está indo para a tela do Google.
        return result.error ? { error: translateAuthError(result.error) } : {}
      }

      if (type === 'resend') {
        const result = await resendConfirmation(values)
        if (result.error) return { error: translateAuthError(result.error) }
        return { success: `Enviamos um novo link de confirmação para ${values.email}. Veja também a caixa de spam.` }
      }

      if (type === 'forgot') {
        const result = await resetPassword(values)
        if (result.error) return { error: translateAuthError(result.error) }
        return { success: `Se existir uma conta com ${values.email}, você receberá um link para redefinir a senha.` }
      }

      const result = await signIn(values)
      if (result.error) {
        return { error: translateAuthError(result.error), canResend: isEmailNotConfirmed(result.error) }
      }
      return {}
    } catch (unexpected) {
      return { error: translateAuthError(unexpected) }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
        Carregando autenticação...
      </div>
    )
  }

  if (user && recovering) {
    return (
      <Suspense fallback={<PageLoading />}>
        <ResetPasswordPage
          onSubmit={async (password) => {
            const result = await updatePassword(password)
            return result.error ? { error: translateAuthError(result.error) } : {}
          }}
          onCancel={cancelRecovery}
        />
      </Suspense>
    )
  }

  if (!user) {
    return (
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/privacidade" element={<PrivacyPage />} />
            <Route path="/termos" element={<TermsPage />} />
            <Route path="/cancelamento" element={<RefundPage />} />
            <Route
              path="*"
              element={
                <LoggedOutFallback>
                  <AuthPage
                    onAuthenticate={handleAuthenticate}
                    authError={translateAuthError(authError) || initialAuthLink.error}
                    isSubmitting={isSubmitting}
                  />
                </LoggedOutFallback>
              }
            />
          </Routes>
        </Suspense>
        <RouteMeta loggedIn={false} />
        <AnalyticsConsent />
      </BrowserRouter>
    )
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <FinanceDataProvider key={user.id}>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<DashboardPage onSignOut={signOut} />} />
          <Route path="/transactions" element={<TransactionsPage onSignOut={signOut} />} />
          <Route path="/cards" element={<CardsPage onSignOut={signOut} />} />
          <Route path="/invoices" element={<InvoicesPage onSignOut={signOut} />} />
          <Route path="/planning" element={<PlanningPage onSignOut={signOut} />} />
          <Route path="/goals" element={<GoalsPage onSignOut={signOut} />} />
          <Route path="/categories" element={<CategoriesPage onSignOut={signOut} />} />
          <Route path="/reports" element={<ReportsPage onSignOut={signOut} />} />
          <Route path="/imports" element={<ImportsPage onSignOut={signOut} />} />
          <Route path="/finance-ai" element={<FinanceAIComingSoonPage onSignOut={signOut} />} />
          <Route path="/settings" element={<SettingsPage onSignOut={signOut} />} />
          <Route path="/privacidade" element={<PrivacyPage />} />
          <Route path="/termos" element={<TermsPage />} />
          <Route path="/cancelamento" element={<RefundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      </FinanceDataProvider>
      <RouteMeta loggedIn />
      <AnalyticsConsent />
    </BrowserRouter>
  )
}

export default App
