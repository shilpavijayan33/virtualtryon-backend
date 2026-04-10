import { cookies } from "next/headers";
import { NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function proxyAdminApiRequest(
  path: string,
  options?: {
    method?: "POST" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
  },
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_access_token")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Admin login is required." },
      { status: 401 },
    );
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: options?.method ?? "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const payload = response.status === 204
      ? null
      : ((await response.json()) as Record<string, unknown>);

    if (!response.ok) {
      return NextResponse.json(
        {
          message: String(
            payload?.["message"] ?? "Unable to complete the admin request.",
          ),
        },
        { status: response.status },
      );
    }

    return NextResponse.json(payload ?? { success: true });
  } catch {
    return NextResponse.json(
      { message: "Unable to reach the API." },
      { status: 500 },
    );
  }
}
