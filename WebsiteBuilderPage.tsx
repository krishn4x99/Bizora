import React, { useEffect, useState } from 'react';
import { Globe, ExternalLink, ShieldCheck, RefreshCw, Upload, Copy } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { useToast } from '@/context/ToastContext';
import { websiteService } from '@/services/website.service';
import { businessService } from '@/services/business.service';
import { BIZORA_BASE_DOMAIN } from '@/lib/supabase';
import { isValidDomainInput } from '@/lib/validation';
import { extractErrorMessage } from '@/lib/utils';
import { WebsiteSettings } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { StatusPill } from '@/components/ui/StatusPill';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

export function WebsiteBuilderPage() {
  const { user } = useAuth();
  const { activeBusiness } = useBusiness();
  const toast = useToast();

  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [verifyingDomain, setVerifyingDomain] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [domainInput, setDomainInput] = useState('');

  useEffect(() => {
    if (!activeBusiness) return;
    let active = true;
    setLoading(true);
    websiteService
      .getByBusinessId(activeBusiness.id)
      .then((data) => {
        if (!active) return;
        if (data) {
          setSettings(data);
          setDomainInput(data.custom_domain || '');
        }
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeBusiness, toast]);

  if (!activeBusiness) {
    return (
      <EmptyState
        icon={<Globe className="h-6 w-6" />}
        title="Select a business first"
        description="Create or choose a business to configure its public website."
      />
    );
  }

  if (loading) return <LoadingSpinner label="Loading website settings..." />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await websiteService.upsert(activeBusiness.id, {
        headline: settings.headline,
        description: settings.description,
        cta_label: settings.cta_label,
        hero_image_url: settings.hero_image_url,
        contact_email: settings.contact_email,
        contact_phone: settings.contact_phone,
        contact_address: settings.contact_address,
        subdomain: settings.subdomain,
        is_published: settings.is_published,
        enable_booking: settings.enable_booking,
        enable_enquiries: settings.enable_enquiries,
        enable_menu_link: settings.enable_menu_link,
        seo_title: settings.seo_title,
        seo_description: settings.seo_description,
      });
      setSettings(updated);
      toast.success('Website settings saved.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save website settings.'));
    } finally {
      setSaving(false);
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !settings) return;
    setUploadingHero(true);
    try {
      const url = await businessService.uploadAsset(user.id, 'hero', file);
      setSettings({ ...settings, hero_image_url: url });
      toast.success('Hero image uploaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setUploadingHero(false);
    }
  };

  const handleVerifyDomain = async () => {
    if (!domainInput || !isValidDomainInput(domainInput)) {
      toast.error('Enter a valid domain name (e.g., mycafe.in) without https://');
      return;
    }
    setVerifyingDomain(true);
    try {
      const result = await websiteService.verifyCustomDomain(activeBusiness.id, domainInput);
      const fresh = await websiteService.getByBusinessId(activeBusiness.id);
      if (fresh) setSettings(fresh);
      if (result.verified) {
        toast.success(`Domain ${result.domain} verified successfully.`);
      } else {
        toast.info(result.error || 'DNS records not detected yet. Check instructions below.');
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Domain verification failed. Ensure Edge Function is deployed.'));
    } finally {
      setVerifyingDomain(false);
    }
  };

  const copyText = (value: string) => {
    navigator.clipboard.writeText(value);
    toast.success('Copied to clipboard.');
  };

  const liveUrl = `${window.location.origin}/site/${settings?.subdomain || activeBusiness.slug}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-bizora-cloud">Mini Website Builder</h1>
          <p className="text-sm text-bizora-ice">Configure and publish {activeBusiness.name}'s public website.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href={liveUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" icon={<ExternalLink className="h-3.5 w-3.5" />}>
              Preview Site
            </Button>
          </a>
        </div>
      </div>

      {settings && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSave} className="lg:col-span-2 space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between border-b border-bizora-steel/50 pb-3">
                <h2 className="text-base font-semibold text-bizora-cloud">Content & Branding</h2>
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-bizora-cloud">
                  <input
                    type="checkbox"
                    checked={settings.is_published}
                    onChange={(e) => setSettings({ ...settings, is_published: e.target.checked })}
                    className="rounded border-bizora-steel"
                  />
                  {settings.is_published ? 'Published' : 'Draft (Unpublished)'}
                </label>
              </div>

              <Input
                label="Headline"
                value={settings.headline}
                onChange={(e) => setSettings({ ...settings, headline: e.target.value })}
                placeholder="Handcrafted coffee & fresh bakes"
              />
              <Textarea
                label="Description"
                rows={4}
                value={settings.description}
                onChange={(e) => setSettings({ ...settings, description: e.target.value })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Primary CTA Label"
                  value={settings.cta_label}
                  onChange={(e) => setSettings({ ...settings, cta_label: e.target.value })}
                />
                <Input
                  label="Bizora Subdomain"
                  value={settings.subdomain}
                  onChange={(e) => setSettings({ ...settings, subdomain: e.target.value })}
                  helperText={`https://${settings.subdomain}.${BIZORA_BASE_DOMAIN}`}
                />
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <Input
                    label="Hero Image URL"
                    value={settings.hero_image_url}
                    onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <label className="mt-5 inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-bizora-steel bg-bizora-navy px-3.5 py-2.5 text-xs font-medium text-bizora-cloud hover:border-bizora-ice">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingHero ? 'Uploading...' : 'Upload'}
                  <input type="file" accept="image/*" onChange={handleHeroUpload} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Contact Email"
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                />
                <Input
                  label="Contact Phone"
                  value={settings.contact_phone}
                  onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                />
              </div>
              <Input
                label="Contact Address"
                value={settings.contact_address}
                onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })}
              />

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-xs text-bizora-cloud cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enable_booking}
                    onChange={(e) => setSettings({ ...settings, enable_booking: e.target.checked })}
                  />
                  Show Booking Form
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-bizora-cloud cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enable_enquiries}
                    onChange={(e) => setSettings({ ...settings, enable_enquiries: e.target.checked })}
                  />
                  Show Enquiry Form
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-bizora-cloud cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enable_menu_link}
                    onChange={(e) => setSettings({ ...settings, enable_menu_link: e.target.checked })}
                  />
                  Show QR Menu Link
                </label>
              </div>

              <div className="pt-2">
                <Button type="submit" loading={saving}>Save Website Changes</Button>
              </div>
            </Card>
          </form>

          {/* Custom Domain Verification Panel */}
          <div className="space-y-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-bizora-cloud inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-bizora-ice" /> Custom Domain
                </h2>
                <StatusPill status={settings.domain_status} />
              </div>
              <p className="text-xs text-bizora-ice leading-relaxed">
                Domains are only marked connected after real DNS TXT & CNAME verification succeeds.
              </p>

              <Input
                label="Domain Name"
                placeholder="www.yourbusiness.in"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
              />

              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                loading={verifyingDomain}
                onClick={handleVerifyDomain}
                icon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Verify DNS Records
              </Button>

              {settings.domain_verification_error && (
                <div className="rounded-xl border border-amber-700/60 bg-amber-950/40 p-3 text-xs text-amber-200 leading-relaxed">
                  {settings.domain_verification_error}
                </div>
              )}

              <div className="border-t border-bizora-steel/50 pt-4 space-y-3 text-xs">
                <p className="font-semibold text-bizora-cloud">Required DNS Records</p>

                <div className="rounded-xl bg-bizora-navy/80 border border-bizora-steel p-3 space-y-1">
                  <p className="text-bizora-soft uppercase tracking-wider text-[10px]">TXT Record (Ownership)</p>
                  <p className="text-bizora-ice">Host: <code className="text-bizora-cloud">_bizora.{domainInput || 'yourdomain.com'}</code></p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <code className="text-[11px] text-bizora-cloud truncate">{settings.domain_verification_token}</code>
                    <button
                      type="button"
                      onClick={() => copyText(settings.domain_verification_token)}
                      className="text-bizora-ice hover:text-bizora-cloud"
                      aria-label="Copy verification token"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-bizora-navy/80 border border-bizora-steel p-3 space-y-1">
                  <p className="text-bizora-soft uppercase tracking-wider text-[10px]">CNAME Record (Routing)</p>
                  <p className="text-bizora-ice">Host: <code className="text-bizora-cloud">{domainInput || 'www.yourdomain.com'}</code></p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <code className="text-[11px] text-bizora-cloud">cname.{BIZORA_BASE_DOMAIN}</code>
                    <button
                      type="button"
                      onClick={() => copyText(`cname.${BIZORA_BASE_DOMAIN}`)}
                      className="text-bizora-ice hover:text-bizora-cloud"
                      aria-label="Copy CNAME target"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
