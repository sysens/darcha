import { type NextRequest, NextResponse } from 'next/server';

// O'zbekcha — prefikssiz (/search), ruscha va inglizcha — /ru/search, /en/search.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split('/')[1];
  if (first === 'ru' || first === 'en') return NextResponse.next();
  const url = req.nextUrl.clone();
  if (first === 'uz') {
    url.pathname = pathname.slice(3) || '/';
    return NextResponse.redirect(url, 308);
  }
  url.pathname = `/uz${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ['/((?!api/|uploads/|_next/|.*\\.(?:svg|png|ico|webp|txt|xml|webmanifest|js|json)$).*)'] };
