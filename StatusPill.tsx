import { Badge } from './Badge';

const STATUS_VARIANTS: Record<string, 'default' | 'subtle' | 'accent' | 'success' | 'warning' | 'danger'> = {
  Confirmed: 'success',
  Completed: 'accent',
  Pending: 'warning',
  Cancelled: 'danger',
  Paid: 'success',
  Unpaid: 'warning',
  Overdue: 'danger',
  Draft: 'subtle',
  New: 'accent',
  Contacted: 'warning',
  Resolved: 'success',
  Archived: 'subtle',
  verified: 'success',
  pending_verification: 'warning',
  failed: 'danger',
  unconfigured: 'subtle',
  captured: 'success',
  created: 'subtle',
  authorized: 'accent',
};

export function StatusPill({ status }: { status: string }) {
  const variant = STATUS_VARIANTS[status] ?? 'default';
  const label = status.replace(/_/g, ' ');
  return <Badge variant={variant}>{label}</Badge>;
}
