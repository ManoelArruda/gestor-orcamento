import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { email, userId } = await req.json();

    const response = await fetch('https://api.mercadopago.com/preapproval', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`,
      },
      body: JSON.stringify({
        reason: 'Assinatura Mensal - Gestor de Orçamentos',
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: 49.90,
          currency_id: 'BRL',
        },
        payer_email: email,
        back_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?status=success`,
        external_reference: userId,
      }),
    });

    const data = await response.json();

    if (response.ok) {
      return NextResponse.json({ init_point: data.init_point });
    }

    return NextResponse.json({ error: data.message }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}