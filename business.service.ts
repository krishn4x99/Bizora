import { supabase } from '@/lib/supabase';
import { DEFAULT_OPENING_HOURS, slugify } from '@/lib/utils';
import { validateImageFile } from '@/lib/validation';
import { Business, OpeningHours, SocialLinks } from '@/types/database';

export interface CreateBusinessInput {
  name: string;
  slug?: string;
  category: string;
  description?: string;
  logo_url?: string;
  phone?: string;
  email?: string;
  address?: string;
  currency?: string;
  opening_hours?: OpeningHours;
  social_links?: SocialLinks;
  default_tax_label?: string;
  default_tax_rate?: number;
  tax_registration_no?: string;
}

export const businessService = {
  async listByOwner(userId: string): Promise<Business[]> {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('owner_id', userId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as Business[];
  },

  async getById(id: string): Promise<Business | null> {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as Business | null;
  },

  async getPublicBySlug(slug: string): Promise<Business | null> {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    if (error) throw error;
    return data as Business | null;
  },

  async create(ownerId: string, input: CreateBusinessInput): Promise<Business> {
    const baseSlug = slugify(input.slug || input.name) || `biz-${Date.now()}`;
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
    const requestedSlug = input.slug ? slugify(input.slug) : uniqueSlug;

    const { data, error } = await supabase
      .from('businesses')
      .insert({
        owner_id: ownerId,
        name: input.name.trim(),
        slug: requestedSlug || uniqueSlug,
        category: input.category,
        description: input.description?.trim() ?? '',
        logo_url: input.logo_url?.trim() ?? '',
        phone: input.phone?.trim() ?? '',
        email: input.email?.trim() ?? '',
        address: input.address?.trim() ?? '',
        currency: input.currency || 'INR',
        opening_hours: input.opening_hours ?? DEFAULT_OPENING_HOURS,
        social_links: input.social_links ?? {},
        default_tax_label: input.default_tax_label ?? 'GST',
        default_tax_rate: input.default_tax_rate ?? 0,
        tax_registration_no: input.tax_registration_no ?? '',
      })
      .select('*')
      .single();

    if (error) throw error;
    const biz = data as Business;

    // Auto-create initial website settings row
    await supabase.from('website_settings').insert({
      business_id: biz.id,
      headline: biz.name,
      description: biz.description || `Welcome to ${biz.name}. Book online or reach out directly.`,
      contact_email: biz.email,
      contact_phone: biz.phone,
      contact_address: biz.address,
      subdomain: biz.slug,
      is_published: false,
    });

    return biz;
  },

  async update(id: string, updates: Partial<CreateBusinessInput>): Promise<Business> {
    const payload: Record<string, unknown> = { ...updates };
    if (typeof updates.slug === 'string') {
      payload.slug = slugify(updates.slug);
    }
    const { data, error } = await supabase
      .from('businesses')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Business;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('businesses').delete().eq('id', id);
    if (error) throw error;
  },

  async uploadAsset(userId: string, folder: string, file: File): Promise<string> {
    const validationErr = validateImageFile(file);
    if (validationErr) throw new Error(validationErr);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const path = `${userId}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from('bizora-assets')
      .upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from('bizora-assets').getPublicUrl(path);
    return data.publicUrl;
  },
};
