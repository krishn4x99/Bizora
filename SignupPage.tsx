import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/auth.service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { extractErrorMessage } from '@/lib/utils';
import { isValidEmail } from '@/lib/validation';

export function SignupPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifiedEmailSent, setVerifiedEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authService.signUp(email, password, fullName);
      setVerifiedEmailSent(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not create your account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <AnimatedBackground />
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link to="/">
            <BizoraLogo showTagline markClassName="h-11 w-11" />
          </Link>
          <h1 className="mt-6 font-display text-2xl font-bold text-bizora-cloud">Create your Bizora account</h1>
          <p className="mt-1.5 text-sm text-bizora-ice">Start managing multiple businesses from one workspace.</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-700/60 bg-amber-950/40 p-3.5 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Supabase environment variables are not configured yet. Configure <code>.env</code> before signing up.
            </span>
          </div>
        )}

        <Card>
          {verifiedEmailSent ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-bizora-steel/60 text-bizora-cloud">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-semibold text-bizora-cloud">Verify your email</h2>
              <p className="text-sm text-bizora-ice leading-relaxed">
                We sent a verification link to <strong className="text-bizora-cloud">{email}</strong>. Open the
                link to activate your account, then sign in.
              </p>
              <Link to="/login" className="block pt-2">
                <Button variant="outline" className="w-full">Go to Login</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-red-800/60 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                  {error}
                </div>
              )}
              <Input
                label="Full Name"
                placeholder="Riya Verma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              <Input
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              <Button type="submit" className="w-full" loading={loading} icon={<UserPlus className="h-4 w-4" />}>
                Create Account
              </Button>
            </form>
          )}

          {!verifiedEmailSent && (
            <p className="mt-5 text-center text-xs text-bizora-ice">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-bizora-cloud hover:underline">
                Sign in
              </Link>
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
