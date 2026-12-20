import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, ArrowLeft } from 'lucide-react';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/lib/utils';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.resetPasswordRequest(email);
      setSent(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not send reset email.'));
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
            <BizoraLogo markClassName="h-10 w-10" />
          </Link>
          <h1 className="mt-5 font-display text-2xl font-bold text-bizora-cloud">Reset your password</h1>
          <p className="mt-1.5 text-sm text-bizora-ice">We’ll email you a secure password reset link.</p>
        </div>

        <Card>
          {sent ? (
            <div className="text-center py-4 space-y-4">
              <MailCheck className="h-10 w-10 text-bizora-ice mx-auto" />
              <p className="text-sm text-bizora-cloud">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent.
              </p>
              <Link to="/login" className="block">
                <Button variant="outline" className="w-full">Back to Login</Button>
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
                label="Account Email"
                type="email"
                placeholder="you@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" loading={loading}>
                Send Reset Link
              </Button>
              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-xs text-bizora-ice hover:text-bizora-cloud pt-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to login
              </Link>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
