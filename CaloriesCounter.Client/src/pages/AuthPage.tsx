import { ArrowLeft, Flame, Loader2 } from 'lucide-react';
import { useAuthForm, type AuthMode } from '../hooks/useAuthForm';
import PasswordInput from '../components/auth/PasswordInput';
import DemoLoginSection from '../components/auth/DemoLoginSection';

function getAuthCopy(mode: AuthMode, email: string) {
  const titles: Record<AuthMode, { heading: string; subtitle: string; submit: string }> = {
    login: {
      heading: 'Welcome back',
      subtitle: 'Log in to continue tracking your nutrition.',
      submit: 'Log in',
    },
    register: {
      heading: 'Create account',
      subtitle: 'Get your personalized calorie and macro plan.',
      submit: 'Continue',
    },
    verify: {
      heading: 'Verify your email',
      subtitle: `Enter the 6-digit code sent to ${email.trim()}.`,
      submit: 'Verify email',
    },
    forgot: {
      heading: 'Forgot password',
      subtitle: 'Enter your email and we will send you a 6-digit reset code.',
      submit: 'Send reset code',
    },
    reset: {
      heading: 'Reset password',
      subtitle: `Enter the 6-digit code sent to ${email.trim()} and choose a new password.`,
      submit: 'Reset password',
    },
  };
  return titles[mode];
}

export default function AuthPage() {
  const {
    mode,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    code,
    setCode,
    error,
    setError,
    info,
    submitting,
    resending,
    cooldown,
    demoLoading,
    switchMode,
    handleSubmit,
    handleResend,
    handleDemoLogin,
  } = useAuthForm();

  const current = getAuthCopy(mode, email);

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-xl bg-neutral-950 text-white flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-neutral-950">CaloriesCounter</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-950">{current.heading}</h1>
        <p className="text-neutral-500 mt-1.5 mb-6 text-sm">{current.subtitle}</p>

        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 p-1 bg-neutral-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                mode === 'login' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                mode === 'register' ? 'bg-white text-neutral-950 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Sign up
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 focus:bg-white transition"
              />
            </div>
          )}

          {(mode === 'verify' || mode === 'reset') && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">Verification code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={code}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setCode(digits);
                  setError('');
                }}
                placeholder="123456"
                className="w-full px-4 py-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 text-center text-xl font-mono tracking-[0.4em] focus:outline-none focus:border-neutral-900 focus:bg-white transition"
              />
            </div>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <PasswordInput
              key={`${mode}-password`}
              label={mode === 'reset' ? 'New password' : 'Password'}
              value={password}
              onChange={(val) => {
                setPassword(val);
                setError('');
              }}
              ariaToggleLabel="Toggle password visibility"
              rightSlot={
                mode === 'login' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-900 transition cursor-pointer"
                  >
                    Forgot password?
                  </button>
                ) : undefined
              }
            />
          )}

          {(mode === 'register' || mode === 'reset') && (
            <PasswordInput
              key={`${mode}-confirm`}
              label={mode === 'reset' ? 'Confirm new password' : 'Confirm password'}
              value={confirmPassword}
              onChange={(val) => {
                setConfirmPassword(val);
                setError('');
              }}
              ariaToggleLabel="Toggle confirm password visibility"
            />
          )}

          {info && (
            <div className="px-4 py-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
              {info}
            </div>
          )}

          {error && (
            <div className="px-4 py-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 mt-2 rounded-full bg-neutral-950 text-white font-semibold text-base hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
            {current.submit}
          </button>
        </form>

        {(mode === 'login' || mode === 'register') && (
          <DemoLoginSection
            loading={demoLoading}
            disabled={submitting || demoLoading}
            onClick={handleDemoLogin}
          />
        )}

        {(mode === 'verify' || mode === 'reset') && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-950 disabled:text-neutral-400 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
            </button>
          </div>
        )}

        {(mode === 'verify' || mode === 'forgot' || mode === 'reset') && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to log in
            </button>
          </div>
        )}
      </div>
    </div>
  );
}