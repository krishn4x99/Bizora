import { supabase } from '@/lib/supabase';
import { Enquiry, EnquiryStatus } from '@/types/database';

export interface PublicEnquiryInput {
  business_id: string;
  customer_name: string;
  email: string;
  phone?: string;
  message: string;
}

export const enquiryService = {
  async list(businessId: string): Promise<Enquiry[]> {
    const { data, error } = await supabase
      .from('enquiries')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Enquiry[];
  },

  async submitPublic(input: PublicEnquiryInput): Promise<void> {
    const { error } = await supabase.from('enquiries').insert({
      business_id: input.business_id,
      customer_name: input.customer_name.trim(),
      email: input.email.trim(),
      phone: input.phone?.trim() ?? '',
      message: input.message.trim(),
      status: 'New',
    });
    if (error) throw error;
  },

  async submitPlatformContact(input: { name: string; email: string; subject: string; message: string }) {
    const { error } = await supabase.from('contact_messages').insert({
      name: input.name.trim(),
      email: input.email.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
    });
    if (error) throw error;
  },

  async updateStatus(id: string, status: EnquiryStatus): Promise<Enquiry> {
    const { data, error } = await supabase
      .from('enquiries')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Enquiry;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('enquiries').delete().eq('id', id);
    if (error) throw error;
  },
};
