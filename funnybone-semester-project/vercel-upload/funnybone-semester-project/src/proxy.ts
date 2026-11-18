import { createServerClient } from '@supabase/ssr'
import { getSupabaseAuthCookieOptions } from '@/utils/supabase/authCookies'
import { type NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  if (pathname === '/start' || pathname.startsWith('/start/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace(/^\/start/, '/new')
    return NextResponse.redirect(url)
  }

  const response = NextResponse.next()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabase = createServerClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookieOptions: getSupabaseAuthCookieOptions(supabaseUrl),
    cookies: {
      getAll() {
        return request.cookies.getAll().map((cookie) => ({
          name: cookie.name,
          value: cookie.value,
        }))
      },
      setAll(cookies) {
        cookies.forEach(({ name, value, options }) => {
          response.cookies.set({
            name,
            value,
            ...options,
          })
        })
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user?.is_anonymous) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/start/:path*', '/new'],
}
