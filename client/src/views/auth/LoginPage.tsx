'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShieldCheck, Lock, Mail } from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useToast } from '../../components/common/Toast';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please enter both email and password.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Store mock user session for Phase 1
      localStorage.setItem('emity_auth_user', JSON.stringify({ email, name: email.split('@')[0] }));
      success('Logged in successfully!');
      router.push('/dashboard');
    }, 800);
  };

  return (
    <>
      <SEOHead
        title="Sign In"
        description="Sign in to your EmityTools account to sync favorites, invoice templates, and usage history."
        canonical="/login"
      />

      <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-md">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-white text-black font-extrabold flex items-center justify-center text-sm">
                ET
              </div>
              <span className="font-bold tracking-tight text-white text-xl">EmityTools</span>
            </Link>
            <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back</h1>
            <p className="text-xs text-text-secondary mt-1">
              Access your workspace, saved templates, and favorites
            </p>
          </div>

          <Card variant="elevated" padding="lg">
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                required
              />

              <div className="flex items-center justify-between text-xs text-text-muted">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" className="rounded bg-surface border-border text-white focus:ring-0" />
                  <span>Remember me</span>
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Password reset will be available with Clerk account provider integration.'); }} className="text-text-secondary hover:text-white transition-colors">
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full mt-2"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/[0.08] text-center text-xs text-text-muted">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="text-white font-medium hover:underline">
                Create one for free
              </Link>
            </div>
          </Card>

          <div className="mt-6 text-center text-xs text-text-muted flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Encrypted authentication architecture</span>
          </div>
        </div>
      </div>
    </>
  );
};

