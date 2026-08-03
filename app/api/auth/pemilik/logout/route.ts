import { NextResponse } from "next/server";

export async function POST() {
    const response = NextResponse.json(
        { message: "Logout berhasil" },
        { status: 200 }
    );

    // Hapus cookie token di server-side
    response.cookies.set("token", "", {
        httpOnly: true,
        expires: new Date(0),
        path: "/",
    });

    response.cookies.set("userRole", "", {
        expires: new Date(0),
        path: "/",
    });

    response.cookies.set("userId", "", {
        expires: new Date(0),
        path: "/",
    });

    return response;
}