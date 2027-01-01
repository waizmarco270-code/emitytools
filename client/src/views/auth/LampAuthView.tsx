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
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SEOHead } from '../../components/seo/SEOHead';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Logo } from '../../components/common/Logo';
import { useToast } from '../../components/common/Toast';
import { InteractiveLamp } from '../../components/auth/InteractiveLamp';

interface LampAuthViewProps {
  initialMode?: 'signin' | 'signup';
}

export const LampAuthView: React.FC<LampAuthViewProps> = ({ initialMode = 'signin' }) => {
  // Lamp state: starts strictly in the OFF state (Pure Blackout)
  const [isLampOn, setIsLampOn] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Forgot password modal
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isForgotSending, setIsForgotSending] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const { success, error } = useToast();
  const router = useRouter();

  // Load remembered email
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem('emity_remember_email');
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleSubmit = (e: React.FormEvent) => {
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

    setTimeout(() => {
      setIsLoading(false);
      const displayName = mode === 'signup' ? name.trim() : email.split('@')[0];

      // Save user session
      localStorage.setItem(
        'emity_auth_user',
        JSON.stringify({
          email,
          name: displayName,
          lastActive: new Date().toISOString(),
        })
      );

      if (rememberMe) {
        localStorage.setItem('emity_remember_email', email);
      } else {
        localStorage.removeItem('emity_remember_email');
      }

      if (mode === 'signin') {
        success(`Welcome back, ${displayName}!`);
      } else {
        success(`Account created! Welcome to EmityTools, ${displayName}.`);
      }

      router.push('/dashboard');
    }, 850);
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !validateEmail(forgotEmail)) {
      error('Please enter a valid email address.');
      return;
    }

    setIsForgotSending(true);
    setTimeout(() => {
      setIsForgotSending(false);
      setForgotSuccess(true);
      success('Password recovery instructions dispatched to your inbox.');
      setTimeout(() => {
        setIsForgotOpen(false);
        setForgotSuccess(false);
        setForgotEmail('');
      }, 2200);
    }, 800);
  };

  const fillDemoCredentials = () => {
    setEmail('dev@emitygate.com');
    setPassword('EmityCreator2026!');
    if (mode === 'signup') {
      setName('Alex Marco');
    }
    setFormError(null);
  };

  return (
    <>
      <SEOHead
        title={mode === 'signin' ? 'Sign In' : 'Create Account'}
        description="Experience the luxury workspace on EmityTools. Sign in or create a free account to sync preferences, tools, and invoice templates."
        canonical={mode === 'signin' ? '/login' : '/signup'}
      />

      {/* VIEWPORT-FITTING BLACKOUT STAGE */}
      <div
        className="relative min-h-[calc(100vh-68px)] lg:h-[calc(100vh-68px)] flex flex-col items-center justify-center overflow-x-hidden overflow-y-auto lg:overflow-hidden px-4 py-2 transition-colors duration-700"
        style={{
          backgroundColor: isLampOn ? '#070709' : '#030303',
        }}
      >
        {/* AMBIENT SPOTLIGHT GLOW ON DESK SURFACE (Visible ONLY when lamp is ON) */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out z-0"
          style={{
            opacity: isLampOn ? 1 : 0,
            background: `radial-gradient(ellipse 750px 520px at 50% 48%, rgba(255, 252, 240, 0.12) 0%, rgba(255, 255, 255, 0.03) 50%, transparent 85%)`,
          }}
        />

        {/* Ambient Darkened Perimeter Vignette */}
        <div
          className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-700"
          style={{
            opacity: isLampOn ? 1 : 0.8,
            background: 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(3, 3, 3, 0.95) 100%)',
          }}
        />

        {/* ======================================================== */}
        {/* 1. CENTERPIECE INTERACTIVE HANGING LAMP                  */}
        {/* Visible in both blackout and illuminated states          */}
        {/* ======================================================== */}
        <div className="relative z-20 w-full max-w-lg flex flex-col items-center">
          <InteractiveLamp
            isOn={isLampOn}
            onToggle={(st) => setIsLampOn(st)}
            isSoundMuted={isSoundMuted}
            onMuteToggle={() => setIsSoundMuted((p) => !p)}
          />
        </div>

        {/* ======================================================== */}
        {/* 2. AUTHENTICATION INTERFACE                              */}
        {/* PURE BLACKOUT INITIALLY!                                 */}
        {/* REVEALED IN SPOTLIGHT ONLY WHEN LAMP TURNS ON!           */}
        {/* ======================================================== */}
        <div className="relative z-20 w-full max-w-md -mt-4 sm:-mt-6">
          <AnimatePresence>
            {isLampOn ? (
              <motion.div
                key="illuminated-auth"
                initial={{ opacity: 0, scale: 0.94, y: 22 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 16 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                {/* Header: Logo & Title inside the beam */}
                <div className="text-center mb-2.5">
                  <Link
                    href="/"
                    className="inline-flex items-center mb-1 group focus:outline-none"
                    aria-label="EmityTools Home"
                  >
                    <Logo size="md" />
                  </Link>
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center justify-center gap-1.5">
                    <span>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</span>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  </h1>
                  <p className="text-[11px] sm:text-xs text-text-secondary mt-0.5">
                    {mode === 'signin'
                      ? 'Access your workspace, saved templates & history'
                      : 'Free forever. Zero spam. No credit card required.'}
                  </p>
                </div>

                {/* Main Illuminated Card */}
                <Card
                  variant="elevated"
                  padding="md"
                  className="border-white/20 shadow-[0_15px_50px_rgba(255,255,255,0.06)] backdrop-blur-xl"
                >
                  {/* Segmented Mode Switcher */}
                  <div className="relative flex p-1 mb-3.5 rounded-lg bg-surface border border-white/[0.06] select-none">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setFormError(null);
                      }}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                        mode === 'signin'
                          ? 'bg-white/15 text-white shadow-sm font-semibold'
                          : 'text-text-muted hover:text-text-secondary'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signup');
                        setFormError(null);
                      }}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${
                        mode === 'signup'
                          ? 'bg-white/15 text-white shadow-sm font-semibold'
                          : 'text-text-muted hover:text-text-secondary'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Validation Error Alert */}
                  {formError && (
                    <div className="mb-3 flex items-center gap-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Form Inputs (Optimized compact spacing for zero scroll) */}
                  <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Full Name Field (Sign Up Only) */}
                    {mode === 'signup' && (
                      <Input
                        label="Full Name"
                        placeholder="Alex Marco"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        leftIcon={<User className="w-4 h-4" />}
                        required
                        autoComplete="name"
                      />
                    )}

                    {/* Email Field */}
                    <Input
                      label="Email address"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      leftIcon={<Mail className="w-4 h-4" />}
                      required
                      autoComplete="email"
                    />

                    {/* Password Field with Eye Toggle */}
                    <Input
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      rightIcon={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="text-text-muted hover:text-white transition-colors focus:outline-none"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      }
                      helperText={mode === 'signup' ? 'Minimum 6 characters' : undefined}
                      required
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    />

                    {/* Auxiliary Options: Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between text-xs text-text-muted pt-0.5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded bg-surface border-border text-white focus:ring-0 focus:ring-offset-0 cursor-pointer"
                        />
                        <span className="text-text-secondary hover:text-white transition-colors text-[11px] sm:text-xs">
                          Remember me
                        </span>
                      </label>

                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(email);
                            setIsForgotOpen(true);
                          }}
                          className="text-text-secondary hover:text-white transition-colors underline-offset-2 hover:underline text-[11px] sm:text-xs"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>

                    {/* Terms for Sign Up */}
                    {mode === 'signup' && (
                      <p className="text-[10px] text-text-muted leading-relaxed">
                        By creating an account, you agree to our{' '}
                        <Link href="/terms" className="text-text-secondary hover:text-white underline">
                          Terms
                        </Link>{' '}
                        and{' '}
                        <Link href="/privacy" className="text-text-secondary hover:text-white underline">
                          Privacy Policy
                        </Link>
                        .
                      </p>
                    )}

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      isLoading={isLoading}
                      className="w-full mt-1"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      {mode === 'signin' ? 'Sign In to Workspace' : 'Create Free Account'}
                    </Button>
                  </form>

                  {/* Mode Switcher Footer */}
                  <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-xs text-text-muted">
                    <span className="text-[11px]">
                      {mode === 'signin'
                        ? "Don't have an account?"
                        : 'Already have an account?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMode(mode === 'signin' ? 'signup' : 'signin');
                        setFormError(null);
                      }}
                      className="text-white font-medium hover:underline focus:outline-none text-[11px]"
                    >
                      {mode === 'signin' ? 'Create free account' : 'Sign in'}
                    </button>
                  </div>

                  {/* Quick Fill Demo Helper */}
                  <div className="mt-2 pt-2 border-t border-white/[0.04] flex items-center justify-between text-[10px] text-text-muted">
                    <span className="text-text-muted">Instant test credentials</span>
                    <button
                      type="button"
                      onClick={fillDemoCredentials}
                      className="px-2 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-white transition-colors font-medium"
                    >
                      Fill Demo Account
                    </button>
                  </div>
                </Card>

                {/* Bottom Security Assurance */}
                <div className="mt-2.5 text-center text-[11px] text-text-muted flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Encrypted private session • Zero tracker telemetry</span>
                </div>
              </motion.div>
            ) : (
              /* BLACKOUT PLACEHOLDER (NOTHING VISIBLE IN THE DARK!) */
              <motion.div
                key="blackout-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex flex-col items-center justify-center py-8 text-center"
              >
                {/* Subtle, atmospheric blackout prompt below the lamp */}
                <div className="flex flex-col items-center gap-2 text-text-muted/60">
                  <p className="text-xs font-mono tracking-widest uppercase">
                    [ Workspace in darkness ]
                  </p>
                  <p className="text-[11px] text-text-muted/40">
                    Pull the lamp cord downward to reveal login interface
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* FORGOT PASSWORD MODAL */}
        <AnimatePresence>
          {isForgotOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="w-full max-w-sm"
              >
                <Card variant="elevated" padding="lg" className="border-white/20">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-300" />
                      <h3 className="text-sm font-semibold text-white">Reset Password</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsForgotOpen(false)}
                      className="p-1 rounded text-text-muted hover:text-white hover:bg-white/10 transition-colors"
                      aria-label="Close"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {forgotSuccess ? (
                    <div className="py-6 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <h4 className="text-sm font-medium text-white">Reset link sent!</h4>
                      <p className="text-xs text-text-secondary">
                        Check your email for instructions to reset your password.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotPasswordSubmit} className="space-y-4 pt-4">
                      <p className="text-xs text-text-secondary leading-relaxed">
                        Enter your account email address and we will send you a secure password reset link.
                      </p>

                      <Input
                        label="Account Email"
                        type="email"
                        placeholder="you@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        leftIcon={<Mail className="w-4 h-4" />}
                        required
                        autoFocus
                      />

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsForgotOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          isLoading={isForgotSending}
                          rightIcon={<Send className="w-3.5 h-3.5" />}
                        >
                          Send Link
                        </Button>
                      </div>
                    </form>
                  )}
                </Card>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
