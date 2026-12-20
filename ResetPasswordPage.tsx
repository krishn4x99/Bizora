import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { AnimatedBackground } from '@/components/brand/AnimatedBackground';
import { BizoraLogo } from '@/components/brand/BizoraLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authService.updatePassword(password);
      toast.success('Password updated successfully.');
      navigate('/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Reset session invalid or expired. Request a new link.'));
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
          <h1 className="mt-5 font-display text-2xl font-bold text-bizora-cloud">Set a new password</h1>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-800/60 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}
            <Input
              label="New Password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Re-enter password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" loading={loading} icon={<KeyRound className="h-4 w-4" />}>
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
