import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function ApproveQuotePage({ params }: { params: { token: string } }) {
  const { data: quote } = await supabase
    .from('quotes')
    .select('*, customers(name), quote_items(*), profiles(business_name, phone)')
    .eq('public_token', params.token)
    .single();

  if (!quote) {
    return <div className="p-8 text-center text-red-500 font-bold">Orçamento não encontrado.</div>;
  }

  return (
    <div className="max-w-md mx-auto my-10 p-6 bg-white rounded-xl shadow-md border">
      <h1 className="text-xl font-bold mb-1">{quote.profiles?.business_name || 'Orçamento Comercial'}</h1>
      <p className="text-gray-500 text-sm mb-4">Cliente: {quote.customers?.name}</p>

      <div className="border-t border-b py-4 my-4 space-y-2">
        {quote.quote_items?.map((item: any) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>{item.quantity}x {item.service_title}</span>
            <span className="font-semibold">R$ {item.total_price.toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between text-lg font-bold mb-6">
        <span>Total:</span>
        <span className="text-green-600">R$ {quote.total_amount.toFixed(2)}</span>
      </div>

      {quote.status === 'approved' ? (
        <div className="p-3 bg-green-100 text-green-800 text-center rounded-lg font-bold">
          ✓ Orçamento Aprovado
        </div>
      ) : (
        <form action={async () => {
          'use server';
          await supabase.from('quotes').update({ status: 'approved' }).eq('public_token', params.token);
        }}>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700">
            Aprovar Orçamento
          </button>
        </form>
      )}
    </div>
  );
}