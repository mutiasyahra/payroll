import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

// Routes yang hanya bisa diakses tanpa login
const authOnlyRoutes = ["/login"];

export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Halaman /login hanya untuk yang belum login
  const isAuthOnlyRoute = authOnlyRoutes.includes(path);

  // Semua route selain /login, /api, dan aset statis = protected
  const isPublicRoute = authOnlyRoutes.includes(path);

  // Baca session cookie
  const cookie = req.cookies.get("session")?.value;
  const session = await decrypt(cookie);

  // Jika bukan login page dan tidak ada session → redirect ke /login
  if (!isPublicRoute && !session?.userId) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // Jika sudah login lalu mengakses /login → redirect ke dashboard
  if (isAuthOnlyRoute && session?.userId) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)" ],
};
