import { RAZORPAY_KEY_ID, supabase } from '@/lib/supabase';
import { PaymentRecord } from '@/types/database';

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, handler: (res: unknown) => void) => void;
    };
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color: string };
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: { ondismiss?: () => void };
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const paymentService = {
  async listMyPayments(userId: string): Promise<PaymentRecord[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as PaymentRecord[];
  },

  async createOrder(): Promise<{ order_id: string; amount: number; currency: string; key_id: string }> {
    const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
      body: {},
    });
    if (error) throw new Error(error.message || 'Unable to create Razorpay order.');
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async verifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<{ verified: boolean; status: string }> {
    const { data, error } = await supabase.functions.invoke('verify-razorpay-payment', {
      body: payload,
    });
    if (error) throw new Error(error.message || 'Payment signature verification failed.');
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async startLifetimeCheckout(prefill: { name?: string; email?: string; contact?: string }): Promise<void> {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      throw new Error('Could not load Razorpay Checkout SDK. Check your internet connection.');
    }

    const order = await paymentService.createOrder();
    const key = order.key_id || RAZORPAY_KEY_ID;
    if (!key) {
      throw new Error('Razorpay public key is not configured.');
    }

    return new Promise((resolve, reject) => {
      const rzp = new window.Razorpay!({
        key,
        amount: order.amount,
        currency: order.currency,
        name: 'Bizora',
        description: 'Bizora Lifetime Account Access (One-Time ₹199)',
        order_id: order.order_id,
        prefill,
        theme: { color: '#11212D' },
        handler: async (response) => {
          try {
            await paymentService.verifyPayment(response);
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment checkout was cancelled.')),
        },
      });
      rzp.on('payment.failed', () => {
        reject(new Error('Payment failed. No access was activated.'));
      });
      rzp.open();
    });
  },
};
