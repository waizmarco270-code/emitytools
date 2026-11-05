'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ShieldCheck, Lock, Mail, User } from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { useToast } from '../../components/common/Toast';

export const SignupPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      error('Please complete all fields.');
      return;
    }
    if (password.length < 6) {
      error('Password must be at least 6 characters.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      localStorage.setItem('emity_auth_user', JSON.stringify({ email, name }));
      success('Account created! Welcome to EmityTools.');
      router.push('/dashboard');
    }, 800);
  };

  return (
    <>
      <SEOHead
        title="Create Account"
        description="Join EmityTools to unlock persistent tool preferences, invoice history, and early Pro tier privileges."
        canonical="/signup"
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
            <h1 className="text-2xl font-bold text-white tracking-tight">Create your account</h1>
            <p className="text-xs text-text-secondary mt-1">
              Start with the free suite. No credit card required.
            </p>
          </div>

          <Card variant="elevated" padding="lg">
            <form onSubmit={handleSignup} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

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
                helperText="Minimum 6 characters"
                required
              />

              <p className="text-[11px] text-text-muted leading-relaxed">
                By creating an account, you agree to the{' '}
                <Link href="/terms" className="text-text-secondary underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-text-secondary underline">
                  Privacy Policy
                </Link>
                .
              </p>

              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                className="w-full mt-2"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Create Free Account
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-white/[0.08] text-center text-xs text-text-muted">
              Already have an account?{' '}
              <Link href="/login" className="text-white font-medium hover:underline">
                Sign in
              </Link>
            </div>
          </Card>

          <div className="mt-6 text-center text-xs text-text-muted flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero spam. No unsolicited marketing emails.</span>
          </div>
        </div>
      </div>
    </>
  );
};

