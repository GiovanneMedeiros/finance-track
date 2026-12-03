import { useCallback, useEffect, useState } from 'react'

import { getAttribution, trackSignUp } from '@/services/analytics'
import { toSignupMetadata } from '@/services/attribution'
import { isExistingAccountResponse, normalizeEmail } from '@/utils/authSignup'
import { initialAuthLink } from '@/utils/recoveryLink'
import { supabase } from '@/services/supabaseClient'

const GOOGLE_SIGNUP_KEY = 'financetrack:google-signup'
const NEW_ACCOUNT_WINDOW_MS = 5 * 60 * 1000

// Quem entra com o Google não passa pelo formulário: guardamos aqui a origem do
// anúncio e contamos o cadastro uma vez, só quando a conta acabou de ser criada.
function registerGoogleSignup(user) {
  if (!user || user.app_metadata?.provider !== 'google') return
  const createdAt = Date.parse(user.created_at)
  if (!Number.isFinite(createdAt) || Date.now() - createdAt > NEW_ACCOUNT_WINDOW_MS) return

  try {
    if (window.localStorage.getItem(`${GOOGLE_SIGNUP_KEY}:${user.id}`)) return
    window.localStorage.setItem(`${GOOGLE_SIGNUP_KEY}:${user.id}`, '1')
  } catch {
    return
  }

  trackSignUp()
  const metadata = toSignupMetadata(getAttribution())
  if (Object.keys(metadata).length > 0) {
    supabase.auth.updateUser({ data: metadata }).catch(() => {})
  }
}

export function useSupabaseAuth() {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [recovering, setRecovering] = useState(initialAuthLink.recovery)

  useEffect(() => {
    let isMounted = true

    async function init() {
      const { data, error: initError } = await supabase.auth.getSession()
      if (!isMounted) {
        return
      }

      if (initError) {
        setError(initError.message)
      }

      setSession(data?.session ?? null)
      setUser(data?.session?.user ?? null)
      setLoading(false)
    }

    init()

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      if (event === 'SIGNED_IN') {
        // Fora do callback: o Supabase não aceita chamar o cliente de dentro dele.
        setTimeout(() => registerGoogleSignup(session?.user), 0)
      }
      setSession(session)
      setUser(session?.user ?? null)
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  // signIn/signUp/resetPassword do not toggle `loading`: that flag gates the whole
  // app on the initial session check, and flipping it here would unmount the auth form.
  // Their errors are returned to the caller (the form shows them) instead of stored in `error`.
  const signIn = useCallback(async ({ email, password }) => {
    setError(null)

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      return { error: authError }
    }

    setSession(data.session)
    setUser(data.user)

    return { data }
  }, [])

  const signUp = useCallback(async ({ name, email, password }) => {
    setError(null)

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: {
        // O link de confirmação volta para o site de onde a pessoa se cadastrou.
        emailRedirectTo: window.location.origin,
        data: {
          ...(name ? { full_name: name } : {}),
          ...toSignupMetadata(getAttribution()),
        },
      },
    })

    if (signUpError) {
      return { error: signUpError }
    }

    // E-mail repetido: o Supabase não avisa, então avisamos nós (e não contamos como cadastro).
    if (isExistingAccountResponse(data)) {
      return { error: { message: 'User already registered' } }
    }

    trackSignUp()

    // With email confirmation enabled Supabase returns a user but no session:
    // the account exists but the person must confirm before signing in.
    setSession(data.session)
    setUser(data.session ? data.user : null)

    return { data, needsConfirmation: !data.session }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })

    return oauthError ? { error: oauthError } : {}
  }, [])

  const resendConfirmation = useCallback(async ({ email }) => {
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: normalizeEmail(email),
      options: { emailRedirectTo: window.location.origin },
    })

    return resendError ? { error: resendError } : {}
  }, [])

  const resetPassword = useCallback(async ({ email }) => {
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    })

    if (resetError) {
      return { error: resetError }
    }

    return {}
  }, [])

  const signOut = useCallback(async () => {
    setLoading(true)
    setError(null)

    const { error: signOutError } = await supabase.auth.signOut()

    setLoading(false)

    if (signOutError) {
      setError(signOutError.message)
      return { error: signOutError }
    }

    setSession(null)
    setUser(null)
    return {}
  }, [])

  // Tela "Criar nova senha": usada quando a pessoa chega pelo link de redefinição do e-mail.
  const updatePassword = useCallback(async (password) => {
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) return { error: updateError }
    setRecovering(false)
    window.history.replaceState(null, '', '/')
    return {}
  }, [])

  const cancelRecovery = useCallback(async () => {
    setRecovering(false)
    window.history.replaceState(null, '', '/')
    await supabase.auth.signOut()
    setSession(null)
    setUser(null)
  }, [])

  return {
    user,
    session,
    loading,
    error,
    recovering,
    signIn,
    signUp,
    signOut,
    resetPassword,
    resendConfirmation,
    signInWithGoogle,
    updatePassword,
    cancelRecovery,
  }
}
