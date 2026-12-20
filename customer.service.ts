import { supabase } from '@/lib/supabase';
import { Customer } from '@/types/database';

export type CustomerInput = Omit<Customer, 'id' | 'created_at' | 'updated_at'>;

export const customerService = {
  async list(businessId: string): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Customer[];
  },

  async create(input: CustomerInput): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert({
        ...input,
        name: input.name.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        notes: input.notes.trim(),
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as Customer;
  },

  async update(id: string, updates: Partial<CustomerInput>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Customer;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('customers').delete().eq('id', id);
    if (error) throw error;
  },
};
