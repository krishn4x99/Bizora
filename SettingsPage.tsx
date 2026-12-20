import React, { useEffect, useState } from 'react';
import { ShieldCheck, CreditCard, User, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { authService } from '@/services/auth.service';
import { paymentService } from '@/services/payment.service';
import { isRazorpayConfigured } from '@/lib/supabase';
import { extractErrorMessage, formatDateTime } from '@/lib/utils';
import { PaymentRecord } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { StatusPill } from '@/components/ui/StatusPill';

export function SettingsPage() {
  const { user, profile, entitlement, refreshAccount } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    paymentService
      .listMyPayments(user.id)
      .then(setPayments)
      .catch(() => setPayments([]));
  }, [user?.id]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await authService.updateProfile(user.id, { full_name: fullName, phone });
      await refreshAccount();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpgrade = async () => {
    if (!user) return;
    setPaying(true);
    try {
      await paymentService.startLifetimeCheckout({
        name: fullName || profile?.full_name,
        email: user.email,
        contact: phone || profile?.phone,
      });
      await refreshAccount();
      const updatedPayments = await paymentService.listMyPayments(user.id);
      setPayments(updatedPayments);
      toast.success('Payment verified! Lifetime Bizora access is now active.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Payment could not be completed.'));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-bizora-cloud">Account & Billing Settings</h1>
        <p className="text-sm text-bizora-ice">Manage your profile, lifetime access status, and Razorpay payments.</p>
      </div>

      {/* Account Profile */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-bizora-steel/50 pb-3">
          <User className="h-4 w-4 text-bizora-ice" />
          <h2 className="text-base font-semibold text-bizora-cloud">Account Profile</h2>
        </div>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input label="Email Address" value={user?.email || ''} disabled />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <Button type="submit" loading={savingProfile}>Save Profile</Button>
        </form>
      </Card>

      {/* Lifetime Access Entitlement */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-bizora-steel/50 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-bizora-ice" />
            <h2 className="text-base font-semibold text-bizora-cloud">Lifetime Account Access</h2>
          </div>
          <StatusPill status={entitlement?.has_lifetime_access ? 'captured' : 'created'} />
        </div>

        {entitlement?.has_lifetime_access ? (
          <div className="rounded-xl border border-emerald-800/50 bg-emerald-950/30 p-4 text-sm text-emerald-200">
            Your Bizora Lifetime V1 access is active. Activated on{' '}
            {entitlement.activated_at ? formatDateTime(entitlement.activated_at) : 'verified payment'}.
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-bizora-ice leading-relaxed">
              Unlock Bizora Lifetime Access for a one-time payment of <strong className="text-bizora-cloud">₹199 INR</strong> via Razorpay. No monthly subscription renewals. Access activates strictly after server-side signature verification.
            </p>
            {!isRazorpayConfigured && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-700/60 bg-amber-950/40 p-3 text-xs text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Razorpay credentials are not configured yet. Set <code>VITE_RAZORPAY_KEY_ID</code> in{' '}
                  <code>.env</code> and <code>RAZORPAY_KEY_ID</code>, <code>RAZORPAY_KEY_SECRET</code>, and{' '}
                  <code>RAZORPAY_WEBHOOK_SECRET</code> in Supabase Edge Function secrets.
                </span>
              </div>
            )}
            <Button onClick={handleUpgrade} loading={paying} icon={<CreditCard className="h-4 w-4" />}>
              Pay ₹199 One-Time with Razorpay
            </Button>
          </div>
        )}
      </Card>

      {/* Payment History */}
      <Card className="space-y-4">
        <h2 className="text-base font-semibold text-bizora-cloud">Payment History</h2>
        {payments.length === 0 ? (
          <p className="text-sm text-bizora-soft py-4">No payment records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-bizora-steel text-left text-xs uppercase text-bizora-ice">
                <tr>
                  <th className="py-2 pr-4">Order ID</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bizora-steel/40">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-bizora-cloud">{p.razorpay_order_id}</td>
                    <td className="py-3 pr-4 text-bizora-cloud">₹{(p.amount_paise / 100).toFixed(2)} {p.currency}</td>
                    <td className="py-3 pr-4"><StatusPill status={p.status} /></td>
                    <td className="py-3 text-xs text-bizora-ice">{formatDateTime(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
