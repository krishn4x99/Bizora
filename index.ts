import { getCorsHeaders } from '../_shared/cors.ts';
import { createServiceClient, getAuthenticatedUser } from '../_shared/supabase.ts';
import { hmacSha256Hex, timingSafeEqual } from '../_shared/validation.ts';

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req.headers.get('Origin'));
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  try {
    const { user, error: authError } = await getAuthenticatedUser(req);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: authError || 'Unauthorized' }), {
        status: 401,
        headers: corsHeaders,
      });
    }

    const razorpayKeySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!razorpayKeySecret) {
      return new Response(
        JSON.stringify({ error: 'RAZORPAY_KEY_SECRET is not configured on the server.' }),
        { status: 503, headers: corsHeaders }
      );
    }

    const body = await req.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(
        JSON.stringify({ error: 'Missing required Razorpay verification fields.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    // Verify HMAC-SHA256 signature
    const expectedSignature = await hmacSha256Hex(
      razorpayKeySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`
    );

    if (!timingSafeEqual(expectedSignature, razorpay_signature)) {
      return new Response(
        JSON.stringify({ error: 'Invalid payment signature. Access was not activated.' }),
        { status: 400, headers: corsHeaders }
      );
    }

    const supabase = createServiceClient();

    // Ensure order belongs to authenticated user
    const { data: payment, error: fetchError } = await supabase
      .from('payments')
      .select('id, user_id, status')
      .eq('razorpay_order_id', razorpay_order_id)
      .maybeSingle();

    if (fetchError || !payment) {
      return new Response(JSON.stringify({ error: 'Payment order not found.' }), {
        status: 404,
        headers: corsHeaders,
      });
    }

    if (payment.user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'Forbidden: order does not belong to user.' }), {
        status: 403,
        headers: corsHeaders,
      });
    }

    // Idempotency: if already captured, return success without duplicating
    if (payment.status === 'captured') {
      return new Response(
        JSON.stringify({ verified: true, already_activated: true, status: 'captured' }),
        { status: 200, headers: corsHeaders }
      );
    }

    const { error: updatePaymentError } = await supabase
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'captured',
      })
      .eq('id', payment.id);

    if (updatePaymentError) {
      return new Response(JSON.stringify({ error: 'Failed to update payment record.' }), {
        status: 500,
        headers: corsHeaders,
      });
    }

    const { error: entitlementError } = await supabase
      .from('account_entitlements')
      .upsert(
        {
          user_id: user.id,
          plan_code: 'lifetime_v1',
          has_lifetime_access: true,
          activated_at: new Date().toISOString(),
          payment_id: payment.id,
        },
        { onConflict: 'user_id' }
      );

    if (entitlementError) {
      return new Response(JSON.stringify({ error: 'Failed to activate lifetime access.' }), {
        status: 500,
        headers: corsHeaders,
      });
    }

    return new Response(
      JSON.stringify({ verified: true, status: 'captured', plan_code: 'lifetime_v1' }),
      { status: 200, headers: corsHeaders }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected verification error.';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
