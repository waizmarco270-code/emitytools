'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
  Send,
  Loader2,
  KeyRound,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SEOHead } from '../../components/seo/SEOHead';
import { Logo } from '../../components/common/Logo';
import { useToast } from '../../components/common/Toast';
import { auth } from '@/lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';

interface EmityAuthViewProps {
  initialMode?: 'signin' | 'signup';
}

export const EmityAuthView: React.FC<EmityAuthViewProps> = ({ initialMode = 'signin' }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Status & Error
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState<'google' | 'github' | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Forgot Password Modal
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotSending, setIsForgotSending] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const { success, error, info } = useToast();
  const router = useRouter();

  // Load remembered email on mount
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('emity_remember_email');
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    setMode(initialMode);
    setFormError(null);
  }, [initialMode]);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };

  const passStrength = getPasswordStrength(password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-red-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500'];

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  // Handle Email/Password Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email) {
      setFormError('Please enter your email address.');
      return;
    }
    if (!validateEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setFormError('Please enter your password.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must contain at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }

    setIsLoading(true);

    try {
      if (mode === 'signup') {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) {
          await updateProfile(userCred.user, { displayName: name.trim() });
        }
        success(`Welcome to EmityTools, ${name || userCred.user.email}! Account created.`);
      } else {
        const userCred = await signInWithEmailAndPassword(auth, email, password);
        success(`Welcome back, ${userCred.user.displayName || userCred.user.email}!`);
      }

      if (rememberMe) {
        localStorage.setItem('emity_remember_email', email);
      } else {
        localStorage.removeItem('emity_remember_email');
      }

      router.push('/dashboard');
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      let msg = 'Authentication failed. Please check your credentials.';

      if (fbErr.code === 'auth/user-not-found' || fbErr.code === 'auth/wrong-password' || fbErr.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please try again.';
      } else if (fbErr.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Please sign in instead.';
      } else if (fbErr.code === 'auth/weak-password') {
        msg = 'Password is too weak. Please use at least 6 characters.';
      } else if (fbErr.code === 'auth/too-many-requests') {
        msg = 'Too many attempts. Please wait a few moments and try again.';
      }
      setFormError(msg);
      error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Social Login (Google)
  const handleGoogleSignIn = async () => {
    setIsSocialLoading('google');
    setFormError(null);
    try {
      const provider = new GoogleAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      success(`Signed in with Google as ${userCred.user.displayName || userCred.user.email}!`);
      router.push('/dashboard');
    } catch (err: unknown) {
      const fbErr = err as { code?: string };
      if (fbErr.code !== 'auth/popup-closed-by-user') {
        setFormError('Google sign in was cancelled or interrupted.');
      }
    } finally {
      setIsSocialLoading(null);
    }
  };

  // Handle Social Login (GitHub)
  const handleGithubSignIn = async () => {
    setIsSocialLoading('github');
    setFormError(null);
    try {
      const provider = new GithubAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      success(`Signed in with GitHub as ${userCred.user.displayName || userCred.user.email}!`);
      router.push('/dashboard');
    } catch (err: unknown) {
      const fbErr = err as { code?: string };
      if (fbErr.code !== 'auth/popup-closed-by-user') {
        setFormError('GitHub sign in was cancelled or interrupted.');
      }
    } finally {
      setIsSocialLoading(null);
    }
  };

  // Handle Password Reset
  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !validateEmail(forgotEmail)) {
      error('Please enter a valid email address.');
      return;
    }
    setIsForgotSending(true);
    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setForgotSuccess(true);
      success('Password reset link sent to your inbox.');
    } catch {
      error('Unable to send reset email. Verify your email and try again.');
    } finally {
      setIsForgotSending(false);
    }
  };

  return (
    <>
      <SEOHead
        title={mode === 'signin' ? 'Sign In' : 'Create Account'}
        description="Access your minimal luxury workspace on EmityTools. Sign in or create an account to save templates, tools, and workflows."
        canonical={mode === 'signin' ? '/login' : '/signup'}
      />

      <div className="relative min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-4 py-12 sm:py-16 selection:bg-white/20">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-gradient-to-tr from-violet-600/10 via-white/[0.04] to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-md flex flex-col items-center">
          {/* Top Brand Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <Link
              href="/"
              className="inline-flex items-center mb-4 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl p-1 transition-transform hover:scale-105"
              aria-label="EmityTools Home"
            >
              <Logo size="lg" />
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</span>
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-xs">
              {mode === 'signin'
                ? 'Sign in to access your saved tools, history, and workspace.'
                : 'Join EmityTools to unlock cloud sync, favorites, and privacy tools.'}
            </p>
          </div>

          {/* Main Luxury Glass Auth Card */}
          <div className="w-full rounded-2xl bg-[#111111]/90 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 shadow-[0_8px_32px_rgba(0,0,0,0.6)] flex flex-col gap-6">
            
            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-2 p-1 bg-[#181818] rounded-xl border border-white/[0.08] text-xs font-semibold select-none">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`py-2 rounded-lg transition-all text-center ${
                  mode === 'signin'
                    ? 'bg-white text-black font-bold shadow-md'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`py-2 rounded-lg transition-all text-center ${
                  mode === 'signup'
                    ? 'bg-white text-black font-bold shadow-md'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Quick 1-Click Social Sign In */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSocialLoading !== null || isLoading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-surface hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition-all transform active:scale-95 disabled:opacity-50"
              >
                {isSocialLoading === 'google' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={handleGithubSignIn}
                disabled={isSocialLoading !== null || isLoading}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-surface hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-white transition-all transform active:scale-95 disabled:opacity-50"
              >
                {isSocialLoading === 'github' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                )}
                <span>GitHub</span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/[0.08]" />
              </div>
              <span className="relative px-3 bg-[#111111] text-[11px] uppercase tracking-wider text-text-muted font-mono font-medium">
                or continue with email
              </span>
            </div>

            {/* Error Message Alert */}
            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              {/* Name Field (Sign Up Only) */}
              {mode === 'signup' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-text-secondary">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={mode === 'signup'}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 text-white text-xs placeholder:text-text-muted focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-text-secondary">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 text-white text-xs placeholder:text-text-muted focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-text-secondary">Password</label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setIsForgotOpen(true);
                      }}
                      className="text-[11px] text-text-muted hover:text-white transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#181818] border border-white/10 text-white text-xs placeholder:text-text-muted focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white p-1 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Meter (Signup Mode Only) */}
                {mode === 'signup' && password.length > 0 && (
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="grid grid-cols-4 gap-1">
                      {[0, 1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-all duration-300 ${
                            passStrength > step
                              ? strengthColors[passStrength - 1]
                              : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-text-muted font-medium">
                      Strength: <strong className="text-white">{strengthLabels[Math.max(0, passStrength - 1)]}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Remember Me Checkbox */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded bg-[#181818] border border-white/20 text-white accent-white focus:ring-0"
                  />
                  <span className="text-xs text-text-secondary">Remember my email</span>
                </label>
              </div>

              {/* Submit Action Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-white text-black font-extrabold text-xs sm:text-sm hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.15)] disabled:opacity-50 transform active:scale-[0.98]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>Processing securely...</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'signin' ? 'Sign In to Workspace' : 'Create Free Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Autofill Helper */}
            <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-text-muted">
              <span>Testing without signup?</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('dev@emitygate.com');
                  setPassword('EmityGate2026!');
                  setMode('signin');
                  info('Demo credentials filled. Click Sign In to test!');
                }}
                className="text-white hover:underline font-medium"
              >
                Autofill Demo Account
              </button>
            </div>
          </div>

          {/* Privacy & Security Sandbox Badge */}
          <div className="mt-6 flex items-center gap-2 text-xs text-text-muted">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Encrypted private session • Zero tracker telemetry</span>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {isForgotOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-sm rounded-2xl bg-[#141414] border border-white/10 p-6 shadow-2xl flex flex-col gap-4 text-text-primary"
            >
              <button
                type="button"
                onClick={() => {
                  setIsForgotOpen(false);
                  setForgotSuccess(false);
                }}
                className="absolute top-4 right-4 p-1 rounded-lg text-text-muted hover:text-white"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-violet-500/20 text-violet-300">
                  <KeyRound className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white">Reset Password</h3>
                  <p className="text-xs text-text-muted">We will email you a secure reset link.</p>
                </div>
              </div>

              {forgotSuccess ? (
                <div className="flex flex-col items-center text-center gap-3 py-4">
                  <span className="p-3 rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="w-6 h-6" />
                  </span>
                  <p className="text-xs text-emerald-300">
                    Password reset link sent to <strong>{forgotEmail}</strong>. Please check your inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotOpen(false);
                      setForgotSuccess(false);
                    }}
                    className="w-full mt-2 py-2.5 rounded-xl bg-white text-black font-bold text-xs"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendReset} className="flex flex-col gap-3.5 mt-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-text-secondary">Account Email</label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="name@example.com"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#1c1c1c] border border-white/10 text-white text-xs focus:outline-none focus:border-white/30"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isForgotSending}
                    className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isForgotSending ? (
                      <Loader2 className="w-4 h-4 animate-spin text-black" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Reset Link</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

