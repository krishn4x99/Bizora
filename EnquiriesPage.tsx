import { useEffect, useState } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { enquiryService } from '@/services/enquiry.service';
import { Enquiry, EnquiryStatus } from '@/types/database';
import { extractErrorMessage, formatDateTime } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusPill } from '@/components/ui/StatusPill';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Resolved', 'Archived'];

export function EnquiriesPage() {
  const { activeBusiness } = useBusiness();
  const toast = useToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!activeBusiness) return;
    setLoading(true);
    enquiryService
      .list(activeBusiness.id)
      .then(setEnquiries)
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [activeBusiness?.id]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-6 w-6" />}
        title="Select a business first"
        description="Choose a business to manage customer enquiries."
      />
    );
  }

  const updateStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const updated = await enquiryService.updateStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      toast.success(`Enquiry marked ${status}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const removeEnquiry = async (id: string) => {
    try {
      await enquiryService.remove(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      toast.success('Enquiry deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-bizora-cloud">Enquiries</h1>
        <p className="text-sm text-bizora-ice">Messages submitted through your published business website.</p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading enquiries..." />
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No enquiries yet"
          description="Publish your website to start receiving customer enquiries directly here."
        />
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <Card key={enq.id} className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-semibold text-bizora-cloud">{enq.customer_name}</h3>
                    <StatusPill status={enq.status} />
                  </div>
                  <p className="text-xs text-bizora-ice mt-0.5">
                    {enq.email}{enq.phone ? ` • ${enq.phone}` : ''} • {formatDateTime(enq.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={(e) => updateStatus(enq.id, e.target.value as EnquiryStatus)}
                    className="rounded-lg bg-bizora-navy border border-bizora-steel px-2.5 py-1.5 text-xs text-bizora-cloud"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeEnquiry(enq.id)}
                    className="text-red-300 hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <p className="text-sm text-bizora-cloud/90 leading-relaxed border-t border-bizora-steel/40 pt-3">
                {enq.message}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
