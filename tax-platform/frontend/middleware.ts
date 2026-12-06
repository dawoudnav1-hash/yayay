import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const api = process.env.API_URL || "http://localhost:8000";
  try {
    const r = await fetch(`${api}/api/auth/me`, { headers: { cookie: req.headers.get("cookie") || "" }, cache: "no-store" });
    if (r.ok) return NextResponse.next();
  } catch {}
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/((?!api|_next|login|favicon.ico).*)"] };
