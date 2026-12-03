import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("fitflow_token");
  const { pathname } = request.url ? new URL(request.url) : { pathname: "" };

  // ถ้าพยายามเข้าหน้าหลักหรือแดชบอร์ดโดยไม่มี Token ให้ดีดไปหน้า Login
  const isProtectedPath = pathname === "/" || pathname.startsWith("/dashboard");
  const isLoginPath = pathname === "/login";

  if (isProtectedPath && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // ถ้าล็อกอินแล้วแต่พยายามกลับไปหน้า Login ให้ดีดกลับหน้าหลัก
  if (isLoginPath && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// กำหนดเส้นทางที่ให้ Middleware ทำงาน
export const config = {
  matcher: ["/", "/login", "/dashboard/:path*"],
};