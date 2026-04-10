import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!body.email || !body.password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 },
      );
    }

    const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const payload = (await response.json()) as {
      accessToken?: string;
      user?: {
        role?: string;
      };
      message?: string;
    };

    if (!response.ok || !payload.accessToken || !payload.user) {
      return NextResponse.json(
        {
          message:
            payload.message ?? "Login failed. Check your credentials and try again.",
        },
        { status: response.status || 401 },
      );
    }

    if (payload.user.role !== "ADMIN") {
      return NextResponse.json(
        { message: "This account does not have admin access." },
        { status: 403 },
      );
    }

    const cookieStore = await cookies();
    cookieStore.set("admin_access_token", payload.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { message: "Unable to reach the API. Start the backend and try again." },
      { status: 500 },
    );
  }
}
