'use client';

import React, { useState } from 'react';
import { User, Shield, Trash2, Mail } from 'lucide-react';
import { SEOHead } from '../../components/seo/SEOHead';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useToast } from '../../components/common/Toast';

export const ProfilePage: React.FC = () => {
  const { success } = useToast();

  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('emity_auth_user');
      return stored ? JSON.parse(stored) : { name: 'Guest User', email: 'guest@emitytools.com' };
    } catch {
      return { name: 'Guest User', email: 'guest@emitytools.com' };
    }
  });

  const [name, setName] = useState(user.name);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...user, name };
    setUser(updated);
    localStorage.setItem('emity_auth_user', JSON.stringify(updated));
    success('Profile updated successfully.');
  };

  const handleClearLocalData = () => {
    if (window.confirm('Clear all local bookmarks and storage data from your device?')) {
      localStorage.removeItem('emity_favorites');
      success('Local storage preferences cleared.');
    }
  };

  return (
    <>
      <SEOHead
        title="User Profile & Settings"
        description="Manage your EmityTools account profile, local device preferences, and security settings."
        canonical="/profile"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted">Account</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            User Profile &amp; Settings
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Manage your account credentials, preferences, and local data storage.
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Details Card */}
          <Card variant="elevated" padding="lg">
            <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-text-muted" />
              <span>Personal Information</span>
            </h2>

            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <Input
                label="Email Address"
                value={user.email}
                disabled
                helperText="Email is managed via authenticated account provider."
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Button type="submit" variant="primary" size="sm">
                Save Changes
              </Button>
            </form>
          </Card>

          {/* Privacy & Local Data */}
          <Card variant="default" padding="lg">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4 text-text-muted" />
              <span>Local Storage &amp; Privacy Hygiene</span>
            </h2>
            <p className="text-xs text-text-secondary max-w-xl leading-relaxed mb-4">
              EmityTools stores bookmarked tools and session preferences inside your browser’s localStorage. You can clear this cached state at any time.
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearLocalData}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Clear Local Bookmarks
            </Button>
          </Card>

          {/* Product Attribution Badge */}
          <div className="p-4 rounded-xl bg-surface border border-border text-xs text-text-muted flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <span>
              Product: <strong className="text-white">EmityTools</strong> • Parent Brand:{' '}
              <strong className="text-white">EmityGate</strong>
            </span>
            <span>
              Founder: <strong className="text-white">WaizMarco</strong>
            </span>
          </div>
        </div>
      </div>
    </>
  );
};
