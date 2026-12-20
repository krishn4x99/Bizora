import { supabase } from '@/lib/supabase';
import { AnalyticsEvent, AnalyticsEventType } from '@/types/database';

export const analyticsService = {
  async trackEvent(
    businessId: string,
    eventType: AnalyticsEventType,
    path = '',
    metadata: Record<string, unknown> = {}
  ): Promise<void> {
    try {
      await supabase.from('analytics_events').insert({
        business_id: businessId,
        event_type: eventType,
        path,
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        metadata,
      });
    } catch {
      // Non-blocking analytics failure
    }
  },

  async listEvents(businessId: string, fromIso?: string, toIso?: string): Promise<AnalyticsEvent[]> {
    let query = supabase
      .from('analytics_events')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: false });

    if (fromIso) query = query.gte('created_at', fromIso);
    if (toIso) query = query.lte('created_at', toIso);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as AnalyticsEvent[];
  },
};
