import { supabase } from '@/lib/supabase';
import { slugify } from '@/lib/utils';
import { WebsiteSettings } from '@/types/database';

export interface DomainVerificationResult {
  domain: string;
  verified: boolean;
  status: 'verified' | 'pending_verification' | 'failed';
  txt_matched: boolean;
  cname_matched: boolean;
  expected_cname: string;
  error: string | null;
}

export const websiteService = {
  async getByBusinessId(businessId: string): Promise<WebsiteSettings | null> {
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('business_id', businessId)
      .maybeSingle();
    if (error) throw error;
    return data as WebsiteSettings | null;
  },

  async getPublicBySubdomain(subdomain: string): Promise<WebsiteSettings | null> {
    const { data, error } = await supabase
      .from('website_settings')
      .select('*')
      .eq('subdomain', subdomain.toLowerCase())
      .eq('is_published', true)
      .maybeSingle();
    if (error) throw error;
    return data as WebsiteSettings | null;
  },

  async upsert(businessId: string, updates: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const payload: Record<string, unknown> = { ...updates, business_id: businessId };
    if (typeof updates.subdomain === 'string') {
      payload.subdomain = slugify(updates.subdomain);
    }
    const { data, error } = await supabase
      .from('website_settings')
      .upsert(payload, { onConflict: 'business_id' })
      .select('*')
      .single();
    if (error) throw error;
    return data as WebsiteSettings;
  },

  async verifyCustomDomain(businessId: string, domain: string): Promise<DomainVerificationResult> {
    const { data, error } = await supabase.functions.invoke('verify-custom-domain', {
      body: { business_id: businessId, domain: domain.trim().toLowerCase() },
    });
    if (error) throw error;
    if (data?.error && data?.verified === undefined) {
      throw new Error(data.error);
    }
    return data as DomainVerificationResult;
  },
};
