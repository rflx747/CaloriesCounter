import { useEffect, useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Eye, EyeOff, Flame, Loader2, Sparkles } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'verify' | 'forgot' | 'reset';

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    if (!err.response) {
      return 'Unable to connect to the server.';
    }
    const data = err.response.data;
    if (typeof data === 'string' && data.trim()) {
      return data;
    }
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message;
    }
    return fallback;
  }
  return 'Unable to connect to the server.';
}

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [demoLoading, setDemoLoading] = useState(false);

  const { login, register, verifyEmail, resendCode, forgotPassword, resetPassword, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const switchMode = (nextMode: AuthMode, nextInfo = '') => {
    setMode(nextMode);
    setError('');
    setInfo(nextInfo);
    setPassword('');
    setConfirmPassword('');
    setCode('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedEmail = email.trim();

    if (mode === 'register' || mode === 'reset') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    if ((mode === 'verify' || mode === 'reset') && code.trim().length !== 6) {
      setError('Enter the 6-digit code from your email.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const profile = await login(trimmedEmail, password);
        if (profile.dailyCaloriesGoal === 0) {
          navigate('/onboarding', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else if (mode === 'register') {
        await register(trimmedEmail, password);
        setCooldown(60);
        switchMode('verify', 'We sent a 6-digit verification code to your email.');
      } else if (mode === 'verify') {
        const profile = await verifyEmail(trimmedEmail, code.trim());
        if (profile.dailyCaloriesGoal === 0) {
          navigate('/onboarding', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else if (mode === 'forgot') {
        await forgotPassword(trimmedEmail);
        setCooldown(60);
        switchMode('reset', 'If an account exists for this email, a 6-digit reset code has been sent.');
      } else if (mode === 'reset') {
        await resetPassword(trimmedEmail, code.trim(), password);
        setCooldown(0);
        switchMode('login', 'Password reset successfully. Log in with your new password.');
      }
    } catch (err) {
      if (mode === 'login' && err instanceof AxiosError) {
        if (err.response?.status === 403) {
          setCooldown(0);
          switchMode('verify', 'Your email is not verified yet. Enter your code or request a new one.');
          return;
        }
        if (err.response?.status === 401) {
          setError('Invalid email or password.');
          return;
        }
      }
      setError(getErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setError('');
    setInfo('');
    setResending(true);

    try {
      if (mode === 'verify') {
        await resendCode(email.trim());
        setInfo('A new verification code has been sent.');
      } else if (mode === 'reset') {
        await forgotPassword(email.trim());
        setInfo('A new reset code has been sent.');
      }
      setCooldown(60);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not resend code. Please try again.'));
    } finally {
      setResending(false);
    }
  };
  
  const handleDemoLogin = async () => {
  if (submitting || demoLoading) return;
  setError('');
  setInfo('');
  setDemoLoading(true);

  try {
    await loginAsDemo();
    navigate('/', { replace: true });
  } catch (err) {
    setError(getErrorMessage(err, 'Unable to start demo session.'));
  } finally {
    setDemoLoading(false);
  }
};

  const titles: Record<AuthMode, { heading: string; subtitle: string; submit: string }> = {
    login: {
      heading: 'Welcome back',
      subtitle: 'Sign in to continue tracking your nutrition.',
      submit: 'Log in',
    },
    register: {
      heading: 'Create account',
      subtitle: 'Start your personalized calorie and macro plan.',
      submit: 'Continue',
    },
    verify: {
      heading: 'Verify your email',
      subtitle: `Enter the 6-digit code sent to ${email.trim()}`,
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

  const current = titles[mode];

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-8">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-neutral-950 text-white flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-neutral-950">
            CaloriesCounter
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
          {current.heading}
        </h1>
        <p className="text-neutral-500 mt-1.5 mb-6 text-sm">
          {current.subtitle}
        </p>

        {(mode === 'login' || mode === 'register') && (
          <div className="grid grid-cols-2 p-1 bg-neutral-100 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-neutral-950 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2.5 text-sm font-semibold rounded-xl transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-neutral-950 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              Sign up
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@example.com"
                className="w-full px-4 py-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-900 transition"
              />
            </div>
          )}

          {(mode === 'verify' || mode === 'reset') && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Verification code
              </label>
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
                  if (error) setError('');
                }}
                placeholder="000000"
                className="w-full px-4 py-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-900 transition text-center text-lg font-semibold tracking-[0.4em]"
              />
            </div>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'reset') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-neutral-700">
                  {mode === 'reset' ? 'New password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-medium text-neutral-500 hover:text-neutral-900 transition cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full px-4 py-3.5 pr-12 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {(mode === 'register' || mode === 'reset') && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                {mode === 'reset' ? 'Confirm new password' : 'Confirm password'}
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="••••••••"
                  className="w-full px-4 py-3.5 pr-12 rounded-2xl border border-neutral-200 bg-neutral-50/70 text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus:bg-white focus:border-neutral-900 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 cursor-pointer"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          )}

          {info && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
              {info}
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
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
        <div className="mt-5">
          <div className="relative flex items-center justify-center mb-4">
            <div className="w-full border-t border-neutral-200" />
            <span className="bg-white px-3 text-xs font-medium text-neutral-400 uppercase tracking-wider">
              or
            </span>
            <div className="w-full border-t border-neutral-200" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting || demoLoading}
            className="w-full py-3.5 rounded-full border border-neutral-200 bg-neutral-50 text-neutral-900 font-semibold text-sm hover:bg-neutral-100 active:scale-[0.99] disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-2"
          >
            {demoLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Try Demo Account
          </button>
        </div>
      )}

        {(mode === 'verify' || mode === 'reset') && (
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={cooldown > 0 || resending}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-950 disabled:text-neutral-400 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {resending
                ? 'Sending...'
                : cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : 'Resend code'}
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