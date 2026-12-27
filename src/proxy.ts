import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
export default auth((req) => {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/") && ["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.nextUrl.host) {
      return NextResponse.json(
        { success: false, error: { code: "FORBIDDEN", message: "Cross-origin request rejected" } },
        { status: 403 },
      );
    }
  }
  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !req.auth) {
    const url = new URL("/admin/login", req.nextUrl.origin);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }
  if (pathname === "/admin/login" && req.auth) {
    return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl.origin));
  }
  return NextResponse.next();
});
export const config = { matcher: ["/admin/:path*", "/api/:path*"] };
