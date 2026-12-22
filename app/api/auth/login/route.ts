import { NextResponse } from "next/server";
import { createSession } from "@/lib/session";

export async function POST(request: Request) {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@payroll.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    // Validate credentials
    if (email !== adminEmail || password !== adminPassword) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    // Create session
    await createSession("admin-001", adminEmail, "admin");

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Login request failed:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
