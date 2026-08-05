import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = body?.data?.id;
    const type = body?.type;

    if (type === 'subscription_preapproval' && id) {
      const mpRes = await fetch(`https://api.mercadopago.com/preapproval/${id}`, {
        headers: {
          Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
        },
      });

      if (mpRes.ok) {
        const subscription = await mpRes.json();
        const userId = subscription.external_reference;
        const status = subscription.status === 'authorized' ? 'active' : 'past_due';

        await supabase
          .from('profiles')
          .update({
            subscription_status: status,
            mp_preapproval_id: subscription.id,
          })
          .eq('id', userId);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}