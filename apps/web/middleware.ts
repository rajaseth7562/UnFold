import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (!request.cookies.has('campusly_session')) {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    const protocol = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol;
    const loginUrl = new URL('/login', host ? `${protocol}://${host}` : request.url);
    loginUrl.searchParams.set('next', '/campus');
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/campus/:path*'],
};
