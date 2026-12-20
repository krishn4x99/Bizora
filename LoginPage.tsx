import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, AlertTriangle } from 'lucide-react';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/auth.service';
import { isSupabaseConfigured } from '@/lib/supabase';
import { extractErrorMessage } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const from = (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.signIn(email, password);
      toast.success('Welcome back to Bizora.');
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please verify your email and password.'));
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
          <h1 className="mt-6 font-display text-2xl font-bold text-bizora-cloud">Sign in to your account</h1>
          <p className="mt-1.5 text-sm text-bizora-ice">Access your businesses, bookings, menus, and invoices.</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-700/60 bg-amber-950/40 p-3.5 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Supabase environment variables are not configured yet. Copy <code>.env.example</code> to{' '}
              <code>.env</code> and add your project URL and anon key.
            </span>
          </div>
        )}

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-800/60 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}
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
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-xs text-bizora-ice hover:text-bizora-cloud">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" className="w-full" loading={loading} icon={<LogIn className="h-4 w-4" />}>
              Sign In
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-bizora-ice">
            New to Bizora?{' '}
            <Link to="/signup" className="font-semibold text-bizora-cloud hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
