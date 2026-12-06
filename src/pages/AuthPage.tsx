import * as React from 'react'
import { motion } from 'framer-motion'
import { Loader2, MailCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/ui/Logo'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import { isSupabaseConfigured } from '@/lib/backend/api'
import { GOOGLE_CANCELLED, isGoogleSignInConfigured } from '@/lib/backend/googleAuth'
import { cn } from '@/lib/utils'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ACCOUNT_DELETED_KEY } from '@/lib/accountDeleted'
import { DEMO_RESET_CODE } from '@/lib/backend/mockApi'
import { CodeInput } from '@/components/auth/CodeInput'

// A simple check: something@something.something, with no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldErrors = { displayName?: string; email?: string; password?: string }

export default function AuthPage() {
  const { signIn, signUp, signInWithGoogle, requestPasswordReset, requestSignInCode, verifyEmailCode, resetPasswordWithCode, verifySignUpCode, resendSignUpCode } = useAuth()
  const navigate = useNavigate()
  // Sent here by the Delete account button: say that it worked (shown once)
  const [accountDeleted] = React.useState(() => {
    try {
      return sessionStorage.getItem(ACCOUNT_DELETED_KEY) === '1'
    } catch {
      return false
    }
  })
  React.useEffect(() => {
    try {
      sessionStorage.removeItem(ACCOUNT_DELETED_KEY)
    } catch {
      // nothing to clear
    }
  }, [])
  const [mode, setMode] = React.useState<'signin' | 'signup' | 'forgot' | 'link'>('signin')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [displayName, setDisplayName] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [checkEmail, setCheckEmail] = React.useState(false)
  const [resetSent, setResetSent] = React.useState(false)
  const [googleLoading, setGoogleLoading] = React.useState(false)
  const [linkSent, setLinkSent] = React.useState(false)
  const [code, setCode] = React.useState('')
  const [resetCode, setResetCode] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [codeResent, setCodeResent] = React.useState(false)
  const [signUpCode, setSignUpCode] = React.useState('')
  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({})

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email, like name@example.com.')
      return
    }
    setLoading(true)
    try {
      await requestPasswordReset(email)
      setResetSent(true)
    } catch (err) {
      if (err instanceof Error && err.message === 'DEMO_MODE_NOT_SUPPORTED') {
        setError('Password reset needs a real backend and isn’t available in this demo. Use the demo admin login below.')
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\d{6}$/.test(resetCode.trim())) {
      setError('Enter the 6-digit code from your email.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('The two passwords do not match.')
      return
    }
    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters.')
      return
    }
    setLoading(true)
    try {
      await resetPasswordWithCode(email, resetCode.trim(), newPassword)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendCode = async () => {
    setError(null)
    setCodeResent(false)
    setLoading(true)
    try {
      await requestPasswordReset(email)
      setCodeResent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email, like name@example.com.')
      return
    }
    setLoading(true)
    try {
      await requestSignInCode(email)
      setLinkSent(true)
    } catch (err) {
      if (err instanceof Error && err.message === 'DEMO_MODE_NOT_SUPPORTED') {
        setError('Email sign-in needs the real backend and isn’t available in this demo. Use the demo admin login below.')
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\d{6}$/.test(code.trim())) {
      setError('Enter the 6-digit code from your email.')
      return
    }
    setLoading(true)
    try {
      await verifyEmailCode(email, code.trim())
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignUpCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\d{6}$/.test(signUpCode.trim())) {
      setError('Enter the 6-digit code from your email.')
      return
    }
    setLoading(true)
    try {
      await verifySignUpCode(email, signUpCode.trim())
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendSignUpCode = async () => {
    setError(null)
    setCodeResent(false)
    setLoading(true)
    try {
      await resendSignUpCode(email)
      setCodeResent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError(null)
    setGoogleLoading(true)
    try {
      await signInWithGoogle()
      navigate('/', { replace: true })
    } catch (err) {
      // Closing the Google picker is not an error.
      if (!(err instanceof Error && err.message === GOOGLE_CANCELLED)) {
        setError(err instanceof Error ? err.message : 'Google sign-in failed. Please try again.')
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    // Checked here (not by the browser) so every message uses the app's own red text under the field.
    const problems: FieldErrors = {}
    if (mode === 'signup' && !displayName.trim()) problems.displayName = 'Enter your name.'
    if (!EMAIL_RE.test(email.trim())) problems.email = 'Enter a valid email, like name@example.com.'
    if (mode === 'signup' && password.length < 6) problems.password = 'Your password must be at least 6 characters.'
    if (mode === 'signin' && !password) problems.password = 'Enter your password.'
    setFieldErrors(problems)
    if (Object.keys(problems).length > 0) return
    setLoading(true)
    try {
      if (mode === 'signup') {
        await signUp(email, password, displayName)
      } else {
        await signIn(email, password)
      }
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_CONFIRMATION_REQUIRED') {
        setCheckEmail(true)
      } else if (err instanceof Error && /already registered/i.test(err.message)) {
        setError(
          'An account with this email already exists. Switch to Sign In above — and tap "Forgot password?" there if you can\'t remember it.',
        )
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (checkEmail) {
    return (
      <div className="flex min-h-[calc(100dvh-10rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] items-center justify-center px-4 pt-safe">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo className="mb-5 h-14 w-14 rounded-2xl" />
            <h1 className="font-display text-3xl tracking-wide text-foreground">Enter your code</h1>
            <p className="mt-2 text-sm text-muted-foreground font-body">
              We sent a 6-digit code to <span className="text-foreground">{email}</span>. Enter it to finish creating your account.
            </p>
          </div>

          <Card className="border-border shadow-none">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSignUpCodeSubmit} noValidate className="space-y-4">
                <div>
                  <Label htmlFor="signUpCode">6-digit code</Label>
                  <div className="mt-1.5">
                    <CodeInput id="signUpCode" value={signUpCode} onChange={setSignUpCode} disabled={loading} autoFocus />
                  </div>
                  {!isSupabaseConfigured && <p className="mt-1.5 text-xs text-muted-foreground">Demo: the code is {DEMO_RESET_CODE}.</p>}
                </div>
                {error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>
                )}
                {codeResent && !error && (
                  <div className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">A new code is on its way.</div>
                )}
                <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm email
                </Button>
                <button
                  type="button"
                  onClick={handleResendSignUpCode}
                  disabled={loading}
                  className="flex h-11 w-full items-center justify-center text-sm text-foreground underline underline-offset-4 transition-colors hover:text-primary disabled:opacity-50"
                >
                  Send a new code
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  setCodeResent(false)
                  setSignUpCode('')
                  setCheckEmail(false)
                }}
                className="mt-4 flex h-11 w-full items-center justify-center text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                Back to Sign Up
              </button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (resetSent) {
    return (
      <div className="flex min-h-[calc(100dvh-10rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] items-center justify-center px-4 pt-safe">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-gradient shadow-glow-lg">
              <MailCheck className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-4xl tracking-wide text-gradient-gold">Enter your code</h1>
            <p className="mt-1 text-sm text-muted-foreground font-body">
              If an account exists for <span className="text-foreground">{email}</span>, we sent it a 6-digit code. Type the code and choose a new
              password.
            </p>
          </div>

          <Card className="shadow-glow-lg border-primary/10">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
                <div>
                  <Label htmlFor="resetCode">6-digit code</Label>
                  <div className="mt-1.5">
                    <CodeInput id="resetCode" value={resetCode} onChange={setResetCode} disabled={loading} />
                  </div>
                  {!isSupabaseConfigured && <p className="mt-1.5 text-xs text-muted-foreground">Demo: the code is {DEMO_RESET_CODE}.</p>}
                </div>
                <div>
                  <Label htmlFor="newPassword">New password</Label>
                  <PasswordInput
                    id="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="mt-1.5"
                    placeholder="At least 6 characters"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmNewPassword">Confirm new password</Label>
                  <PasswordInput
                    id="confirmNewPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="mt-1.5"
                    placeholder="Type it again"
                  />
                </div>

                {error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>
                )}
                {codeResent && !error && (
                  <div className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">A new code is on its way.</div>
                )}

                <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Reset password
                </Button>
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="w-full text-center text-xs text-muted-foreground underline underline-offset-2 disabled:opacity-50"
                >
                  Send a new code
                </button>
                <p className="text-center text-xs text-muted-foreground">
                  Nothing after a couple of minutes? Check your spam folder and make sure you used the email you signed up with. Still stuck? Email{' '}
                  <a href="mailto:joinmyfit@gmail.com" className="text-primary underline underline-offset-2">
                    joinmyfit@gmail.com
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setCodeResent(false)
                    setResetCode('')
                    setNewPassword('')
                    setConfirmPassword('')
                    setResetSent(false)
                    setMode('signin')
                  }}
                  className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (mode === 'link') {
    return (
      <div className="flex min-h-[calc(100dvh-10rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] items-center justify-center px-4 pt-safe">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo className="mb-5 h-14 w-14 rounded-2xl" />
            <h1 className="font-display text-3xl tracking-wide text-foreground">{linkSent ? 'Check your email' : 'Sign in with email'}</h1>
            <p className="mt-2 text-sm text-muted-foreground font-body">
              {linkSent ? (
                <>
                  We sent a sign-in link and a 6-digit code to <span className="text-foreground">{email}</span>. Tap the link on this phone, or type the code below.
                </>
              ) : (
                'We will email you a link and a code. No password needed.'
              )}
            </p>
          </div>

          <Card className="border-border shadow-none">
            <CardContent className="p-6 sm:p-8">
              {linkSent ? (
                <form onSubmit={handleCodeSubmit} noValidate className="space-y-4">
                  <div>
                    <Label htmlFor="signInCode">6-digit code</Label>
                    <div className="mt-1.5">
                      <CodeInput id="signInCode" value={code} onChange={setCode} disabled={loading} />
                    </div>
                    {!isSupabaseConfigured && <p className="mt-1.5 text-xs text-muted-foreground">Demo: the code is {DEMO_RESET_CODE}.</p>}
                  </div>
                  {error && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>
                  )}
                  <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Sign in
                  </Button>
                  <button
                    type="button"
                    className="w-full text-center text-xs text-muted-foreground underline underline-offset-2"
                    onClick={() => {
                      setLinkSent(false)
                      setCode('')
                      setError(null)
                    }}
                  >
                    Send a new link
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLinkSubmit} noValidate className="space-y-4">
                  <div>
                    <Label htmlFor="linkEmail">Email</Label>
                    <Input
                      id="linkEmail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="mt-1.5"
                      placeholder="you@example.com"
                    />
                  </div>
                  {error && (
                    <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>
                  )}
                  <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Email me a sign-in link
                  </Button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  setLinkSent(false)
                  setMode('signin')
                }}
                className="mt-5 w-full text-center text-sm text-muted-foreground hover:text-foreground"
              >
                Back to sign in
              </button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  if (mode === 'forgot') {
    return (
      <div className="flex min-h-[calc(100dvh-10rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] items-center justify-center px-4 pt-safe">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <Logo className="mb-5 h-14 w-14 rounded-2xl" />
            <h1 className="font-display text-3xl tracking-wide text-foreground">Reset your password</h1>
            <p className="mt-2 text-sm text-muted-foreground font-body">
              Enter your email and we'll send you a 6-digit code.
            </p>
          </div>

          <Card className="border-border shadow-none">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                <div>
                  <Label htmlFor="forgotEmail">Email</Label>
                  <Input
                    id="forgotEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1.5"
                    placeholder="you@example.com"
                  />
                </div>

                {error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                    {error}
                  </div>
                )}

                <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Send Code
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Can't get the email? Contact{' '}
                  <a href="mailto:joinmyfit@gmail.com" className="text-primary underline underline-offset-2">
                    joinmyfit@gmail.com
                  </a>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setError(null)
                    setMode('signin')
                  }}
                  className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-[calc(100dvh-10rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] items-center justify-center px-4 pt-safe">
      <ThemeToggle className="absolute right-4 top-safe" />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <div className="mb-5 flex flex-col items-center text-center">
          <Logo className="mb-4 h-14 w-14 rounded-2xl" />
          <h1 className="font-display text-3xl tracking-wide text-foreground">
            {mode === 'signup' ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground font-body">
            {mode === 'signup' ? 'Start your training in under a minute.' : 'Sign in to continue your training.'}
          </p>
        </div>

        {accountDeleted && (
          <div role="status" className="mb-4 rounded-lg border border-border bg-card px-4 py-3 text-sm">
            <p className="font-semibold">Your account has been deleted.</p>
            <p className="mt-1 text-muted-foreground">
              Your programs, history and food log are gone for good. We are sending you a confirmation email. If you had a Google Play
              subscription, cancel it in Google Play so you are not charged again.
            </p>
          </div>
        )}

        <Card className="border-border shadow-none">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6 flex h-11 rounded-xl bg-muted p-1">
              {(['signin', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'flex-1 rounded-lg text-sm transition-colors',
                    mode === m ? 'bg-card font-medium text-foreground shadow-sm' : 'text-muted-foreground',
                  )}
                >
                  {m === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>

            {isSupabaseConfigured && isGoogleSignInConfigured && (
              <div className="mb-6">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full gap-3 bg-white text-[#1f1f1f] hover:bg-white/90 hover:text-[#1f1f1f]"
                  onClick={handleGoogle}
                  disabled={googleLoading || loading}
                >
                  {googleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                  )}
                  Continue with Google
                </Button>
                <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="h-px flex-1 bg-border" />
                  or use your email
                  <div className="h-px flex-1 bg-border" />
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <Label htmlFor="displayName">Display name</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    aria-invalid={!!fieldErrors.displayName}
                    className="mt-1.5"
                    placeholder="Alex Rivera"
                  />
                  {fieldErrors.displayName && <p className="mt-1.5 text-sm text-destructive">{fieldErrors.displayName}</p>}
                </div>
              )}
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!fieldErrors.email}
                  className="mt-1.5"
                  placeholder="you@example.com"
                />
                {fieldErrors.email && <p className="mt-1.5 text-sm text-destructive">{fieldErrors.email}</p>}
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <PasswordInput
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!fieldErrors.password}
                  className="mt-1.5"
                  placeholder="••••••••"
                />
                {fieldErrors.password && <p className="mt-1.5 text-sm text-destructive">{fieldErrors.password}</p>}
                {mode === 'signin' && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null)
                        setMode('forgot')
                      }}
                      className="flex h-11 items-center text-sm text-foreground underline underline-offset-4 transition-colors hover:text-primary"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full gap-2" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'signin' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => {
                  setError(null)
                  setMode('link')
                }}
                className="mt-2 flex h-11 w-full items-center justify-center text-sm text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                Email me a sign-in link instead
              </button>
            )}

            {mode === 'signup' && (
              <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
                By continuing you agree to our{' '}
                <Link to="/terms" className="inline-block py-2 underline underline-offset-2 transition-colors hover:text-primary">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="inline-block py-2 underline underline-offset-2 transition-colors hover:text-primary">
                  Privacy Policy
                </Link>
                .
              </p>
            )}

          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
