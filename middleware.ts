import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value
  const pathname = request.nextUrl.pathname

  const isDashboard = pathname.startsWith('/dashboard')
  const isLoginPage = pathname === '/login'

  if (isDashboard && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  if (isLoginPage && token) {
    return NextResponse.redirect(new URL('/dashboard/streams', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}
