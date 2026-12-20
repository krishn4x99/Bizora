import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Building2, Check, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { businessService, CreateBusinessInput } from '@/services/business.service';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import { BUSINESS_CATEGORIES, DEFAULT_OPENING_HOURS, extractErrorMessage } from '@/lib/utils';
import { Business, OpeningHours } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';

const DAYS: Array<keyof OpeningHours> = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

const EMPTY_FORM: CreateBusinessInput = {
  name: '',
  slug: '',
  category: 'Small Business',
  description: '',
  logo_url: '',
  phone: '',
  email: '',
  address: '',
  currency: 'INR',
  opening_hours: DEFAULT_OPENING_HOURS,
  social_links: {},
  default_tax_label: 'GST',
  default_tax_rate: 0,
  tax_registration_no: '',
};

export function BusinessesPage() {
  const { user } = useAuth();
  const { businesses, activeBusiness, setActiveBusinessId, refreshBusinesses } = useBusiness();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Business | null>(null);
  const [form, setForm] = useState<CreateBusinessInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Business | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, opening_hours: structuredClone(DEFAULT_OPENING_HOURS) });
    setModalOpen(true);
  };

  const openEdit = (biz: Business) => {
    setEditing(biz);
    setForm({
      name: biz.name,
      slug: biz.slug,
      category: biz.category,
      description: biz.description,
      logo_url: biz.logo_url,
      phone: biz.phone,
      email: biz.email,
      address: biz.address,
      currency: biz.currency,
      opening_hours: biz.opening_hours || DEFAULT_OPENING_HOURS,
      social_links: biz.social_links || {},
      default_tax_label: biz.default_tax_label || 'GST',
      default_tax_rate: Number(biz.default_tax_rate || 0),
      tax_registration_no: biz.tax_registration_no || '',
    });
    setModalOpen(true);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingLogo(true);
    try {
      const url = await businessService.uploadAsset(user.id, 'logos', file);
      setForm((prev) => ({ ...prev, logo_url: url }));
      toast.success('Logo uploaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Logo upload failed.'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (form.name.trim().length < 2) {
      toast.error('Business name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const updated = await businessService.update(editing.id, form);
        await refreshBusinesses(updated.id);
        toast.success('Business updated.');
      } else {
        const created = await businessService.create(user.id, form);
        await refreshBusinesses(created.id);
        toast.success('Business created.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save business.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await businessService.remove(deleteTarget.id);
      await refreshBusinesses();
      toast.success(`"${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete business.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">My Businesses</h1>
          <p className="text-sm text-bizora-ice">Create and switch between unlimited businesses under one account.</p>
        </div>
        <Button onClick={openCreate} icon={<Plus className="h-4 w-4" />}>
          Add Business
        </Button>
      </div>

      {businesses.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No businesses yet"
          description="Create your first business profile to configure websites, menus, bookings, and invoicing."
          actionLabel="Add First Business"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {businesses.map((biz) => {
            const isActive = activeBusiness?.id === biz.id;
            return (
              <Card key={biz.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {biz.logo_url ? (
                        <img
                          src={biz.logo_url}
                          alt={biz.name}
                          className="h-11 w-11 rounded-xl object-cover border border-bizora-steel bg-bizora-navy"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-bizora-steel text-sm font-bold text-bizora-cloud">
                          {biz.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-bizora-cloud">{biz.name}</h3>
                        <p className="truncate text-xs text-bizora-ice">{biz.category}</p>
                      </div>
                    </div>
                    {isActive && (
                      <Badge variant="success" className="gap-1 shrink-0">
                        <Check className="h-3 w-3" /> Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-bizora-ice line-clamp-2">
                    {biz.description || 'No description added yet.'}
                  </p>
                  <div className="text-xs text-bizora-soft space-y-1">
                    <p>Slug: <span className="text-bizora-ice">{biz.slug}</span></p>
                    <p>Currency: <span className="text-bizora-ice">{biz.currency}</span> • Tax: <span className="text-bizora-ice">{biz.default_tax_label} {biz.default_tax_rate}%</span></p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-bizora-steel/50">
                  {!isActive && (
                    <Button variant="secondary" size="sm" onClick={() => setActiveBusinessId(biz.id)}>
                      Switch
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(biz)}
                    icon={<Pencil className="h-3.5 w-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(biz)}
                    className="ml-auto text-red-300 hover:text-red-200 hover:bg-red-950/40"
                    aria-label={`Delete ${biz.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Business' : 'Create New Business'}
        maxWidth="2xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Business Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Brew & Bean Cafe"
              required
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={BUSINESS_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Input
              label="URL Slug"
              value={form.slug || ''}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="brew-and-bean"
              helperText="Auto-generated if left empty."
            />
            <Select
              label="Default Currency"
              value={form.currency || 'INR'}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              options={SUPPORTED_CURRENCIES.map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` }))}
            />
          </div>

          <Textarea
            label="Description"
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description shown on your public website and menu."
          />

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                label="Logo URL"
                value={form.logo_url || ''}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <label className="mt-5 inline-flex items-center gap-2 cursor-pointer rounded-xl border border-bizora-steel bg-bizora-navy px-3.5 py-2.5 text-xs font-medium text-bizora-cloud hover:border-bizora-ice">
              <Upload className="h-3.5 w-3.5" />
              {uploadingLogo ? 'Uploading...' : 'Upload'}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
            />
            <Input
              label="Email"
              type="email"
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="hello@business.com"
            />
          </div>
          <Input
            label="Address"
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Street, City, State, Postal Code"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-bizora-steel/50 pt-4">
            <Input
              label="Tax Label"
              value={form.default_tax_label || ''}
              onChange={(e) => setForm({ ...form, default_tax_label: e.target.value })}
              placeholder="GST"
            />
            <Input
              label="Default Tax Rate (%)"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={String(form.default_tax_rate ?? 0)}
              onChange={(e) => setForm({ ...form, default_tax_rate: Number(e.target.value) })}
            />
            <Input
              label="Tax ID / GSTIN"
              value={form.tax_registration_no || ''}
              onChange={(e) => setForm({ ...form, tax_registration_no: e.target.value })}
              placeholder="Optional"
            />
          </div>

          <div className="border-t border-bizora-steel/50 pt-4 space-y-2.5">
            <p className="bizora-label">Social Links</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                placeholder="Instagram URL"
                value={form.social_links?.instagram || ''}
                onChange={(e) =>
                  setForm({ ...form, social_links: { ...form.social_links, instagram: e.target.value } })
                }
              />
              <Input
                placeholder="Facebook URL"
                value={form.social_links?.facebook || ''}
                onChange={(e) =>
                  setForm({ ...form, social_links: { ...form.social_links, facebook: e.target.value } })
                }
              />
              <Input
                placeholder="WhatsApp Number"
                value={form.social_links?.whatsapp || ''}
                onChange={(e) =>
                  setForm({ ...form, social_links: { ...form.social_links, whatsapp: e.target.value } })
                }
              />
              <Input
                placeholder="LinkedIn URL"
                value={form.social_links?.linkedin || ''}
                onChange={(e) =>
                  setForm({ ...form, social_links: { ...form.social_links, linkedin: e.target.value } })
                }
              />
            </div>
          </div>

          <div className="border-t border-bizora-steel/50 pt-4 space-y-2">
            <p className="bizora-label">Opening Hours</p>
            <div className="space-y-2">
              {DAYS.map((day) => {
                const d = (form.opening_hours || DEFAULT_OPENING_HOURS)[day];
                return (
                  <div key={day} className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="w-24 capitalize text-bizora-cloud font-medium">{day}</span>
                    <label className="inline-flex items-center gap-1.5 text-bizora-ice">
                      <input
                        type="checkbox"
                        checked={d.closed}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            opening_hours: {
                              ...(form.opening_hours || DEFAULT_OPENING_HOURS),
                              [day]: { ...d, closed: e.target.checked },
                            },
                          })
                        }
                      />
                      Closed
                    </label>
                    {!d.closed && (
                      <>
                        <input
                          type="time"
                          value={d.open}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              opening_hours: {
                                ...(form.opening_hours || DEFAULT_OPENING_HOURS),
                                [day]: { ...d, open: e.target.value },
                              },
                            })
                          }
                          className="rounded-lg bg-bizora-navy border border-bizora-steel px-2 py-1 text-bizora-cloud"
                        />
                        <span className="text-bizora-soft">to</span>
                        <input
                          type="time"
                          value={d.close}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              opening_hours: {
                                ...(form.opening_hours || DEFAULT_OPENING_HOURS),
                                [day]: { ...d, close: e.target.value },
                              },
                            })
                          }
                          className="rounded-lg bg-bizora-navy border border-bizora-steel px-2 py-1 text-bizora-cloud"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-bizora-steel/50">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>
              {editing ? 'Save Changes' : 'Create Business'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete business?"
        message={`Deleting "${deleteTarget?.name}" permanently removes its website settings, menus, bookings, customers, enquiries, and invoices. This action cannot be undone.`}
      />
    </div>
  );
}
