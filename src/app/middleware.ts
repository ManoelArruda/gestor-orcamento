import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(req: NextRequest) {
  let res = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) { return req.cookies.get(name)?.value; },
        set(name, value, options) { req.cookies.set({ name, value, ...options }); },
        remove(name, options) { req.cookies.set({ name, value: '', ...options }); },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  if (req.nextUrl.pathname.startsWith('/dashboard')) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status, created_at')
      .eq('id', session.user.id)
      .single();

    if (profile) {
      const createdAt = new Date(profile.created_at).getTime();
      const now = new Date().getTime();
      const daysDiff = (now - createdAt) / (1000 * 3600 * 24);

      if (profile.subscription_status !== 'active' && daysDiff > 7) {
        return NextResponse.redirect(new URL('/assinatura?expired=true', req.url));
      }
    }
  }

  return res;
}

export const config = {
  matcher: ['/dashboard/:path*'],
};