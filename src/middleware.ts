import createIntlMiddleware from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { routing } from './i18n/routing'

const intlMiddleware = createIntlMiddleware(routing)

const PUBLIC_PATHS = ['/login']

function getPathnameWithoutLocale(pathname: string) {
  return pathname.replace(/^\/(de|en)/, '') || '/'
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const pathnameWithoutLocale = getPathnameWithoutLocale(pathname)
  const isPublicPath = PUBLIC_PATHS.some(p => pathnameWithoutLocale.startsWith(p))

  // Refresh Supabase session
  const response = intlMiddleware(request)

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Detect locale
  const locale = pathname.match(/^\/(de|en)/)?.[1] ?? routing.defaultLocale

  // Not logged in → redirect to login (unless already there)
  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}/login`
    return NextResponse.redirect(url)
  }

  // Logged in + on login page → redirect to dashboard
  if (user && isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}/dashboard`
    return NextResponse.redirect(url)
  }

  // must_change_password is enforced in the layout (Server Component),
  // but we let /passwort-aendern through always when logged in
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
