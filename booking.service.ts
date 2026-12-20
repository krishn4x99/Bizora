import { supabase } from '@/lib/supabase';
import { Booking, BookingStatus } from '@/types/database';

export interface PublicBookingInput {
  business_id: string;
  customer_name: string;
  phone: string;
  email?: string;
  service_name: string;
  booking_date: string;
  booking_time: string;
  notes?: string;
}

export const bookingService = {
  async list(businessId: string, dateFilter?: string): Promise<Booking[]> {
    let query = supabase
      .from('bookings')
      .select('*')
      .eq('business_id', businessId)
      .order('booking_date', { ascending: true })
      .order('booking_time', { ascending: true });

    if (dateFilter) {
      query = query.eq('booking_date', dateFilter);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Booking[];
  },

  async submitPublic(input: PublicBookingInput): Promise<void> {
    const { error } = await supabase.from('bookings').insert({
      business_id: input.business_id,
      customer_name: input.customer_name.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() ?? '',
      service_name: input.service_name.trim(),
      booking_date: input.booking_date,
      booking_time: input.booking_time,
      notes: input.notes?.trim() ?? '',
      status: 'Pending',
    });
    if (error) throw error;
  },

  async create(input: PublicBookingInput & { customer_id?: string | null; status?: BookingStatus }): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        business_id: input.business_id,
        customer_id: input.customer_id ?? null,
        customer_name: input.customer_name.trim(),
        phone: input.phone.trim(),
        email: input.email?.trim() ?? '',
        service_name: input.service_name.trim(),
        booking_date: input.booking_date,
        booking_time: input.booking_time,
        notes: input.notes?.trim() ?? '',
        status: input.status ?? 'Pending',
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as Booking;
  },

  async updateStatus(id: string, status: BookingStatus): Promise<Booking> {
    const { data, error } = await supabase
      .from('bookings')
      .update({ status })
      .eq('id', id)
      .select('*')
      .single();
    if (error) {
      if (error.code === '23505') {
        throw new Error('Another confirmed booking already exists for this exact date and time slot.');
      }
      throw error;
    }
    return data as Booking;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('bookings').delete().eq('id', id);
    if (error) throw error;
  },
};
