import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { customerSessionCookie, getApiBaseUrl } from "../../../../lib/customer-session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
    };

    if (!body.fullName || !body.email || !body.password) {
      return NextResponse.json(
        { message: "Full name, email, and password are required." },
        { status: 400 },
      );
    }

    const response = await fetch(`${getApiBaseUrl()}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const payload = (await response.json()) as {
      accessToken?: string;
      message?: string;
    };

    if (!response.ok || !payload.accessToken) {
      return NextResponse.json(
        { message: payload.message ?? "Registration failed." },
        { status: response.status || 400 },
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(customerSessionCookie, payload.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "Unable to reach the API." },
      { status: 500 },
    );
  }
}
