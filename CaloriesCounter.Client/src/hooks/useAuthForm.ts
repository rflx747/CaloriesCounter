import { useEffect, useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

export type AuthMode = 'login' | 'register' | 'verify' | 'forgot' | 'reset';

export function useAuthForm() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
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
    setCode('');
    setConfirmPassword('');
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
        navigate(profile.dailyCaloriesGoal === 0 ? '/onboarding' : '/', { replace: true });
      } else if (mode === 'register') {
        await register(trimmedEmail, password);
        setCooldown(60);
        switchMode('verify', 'We sent a 6-digit verification code to your email.');
      } else if (mode === 'verify') {
        const profile = await verifyEmail(trimmedEmail, code.trim());
        navigate(profile.dailyCaloriesGoal === 0 ? '/onboarding' : '/', { replace: true });
      } else if (mode === 'forgot') {
        await forgotPassword(trimmedEmail);
        setCooldown(60);
        switchMode('reset', 'If an account exists for this email, a 6-digit reset code has been sent.');
      } else if (mode === 'reset') {
        await resetPassword(trimmedEmail, code.trim(), password);
        setPassword('');
        switchMode('login', 'Password reset successfully. Log in with your new password.');
      }
    } catch (err) {
      if (mode === 'login' && axios.isAxiosError(err)) {
        if (err.response?.status === 403) {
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

  return {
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
  };
}