import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const userId = request.cookies.get("userId")?.value;
    const userRole = request.cookies.get("userRole")?.value;
    const { pathname } = request.nextUrl;

    // Cek status autentikasi (user dianggap login jika memiliki cookie userId/token)
    const isAuthenticated = Boolean(userId || token);

    const isAdminBengkelPath = pathname.startsWith("/admin_bengkel");
    const isPemilikPath = pathname.startsWith("/pemilik");
    const isAuthPath = pathname.startsWith("/auth") || pathname === "/login";

    // 1. Jika belum login dan mencoba mengakses area proteksi (admin_bengkel atau pemilik)
    if ((isAdminBengkelPath || isPemilikPath) && !isAuthenticated) {
        const loginUrl = new URL("/login", request.url);
        // Simpan halaman tujuan untuk redirect kembali setelah login sukses
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // 2. Proteksi Hak Akses Role (Role Guarding)
    if (isAuthenticated) {
        // Jika ADMIN_BENGKEL mencoba masuk ke halaman PEMILIK
        if (isPemilikPath && userRole !== "PEMILIK") {
            return NextResponse.redirect(new URL("/admin_bengkel", request.url));
        }

        // Jika PEMILIK mencoba masuk ke halaman ADMIN_BENGKEL
        if (isAdminBengkelPath && userRole !== "ADMIN_BENGKEL") {
            return NextResponse.redirect(new URL("/pemilik", request.url));
        }

        // 3. Jika SUDAH LOGIN tetapi mencoba membuka halaman login (/login)
        if (isAuthPath) {
            if (userRole === "PEMILIK") {
                return NextResponse.redirect(new URL("/pemilik", request.url));
            }
            return NextResponse.redirect(new URL("/admin_bengkel", request.url));
        }
    }

    return NextResponse.next();
}

// Konfigurasi Matcher untuk menyaring rute yang diproteksi
export const config = {
    matcher: [
        "/admin_bengkel/:path*",
        "/pemilik/:path*",
        "/auth/:path*",
        "/login",
    ],
};