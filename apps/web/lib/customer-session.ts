import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const customerSessionCookie = "customer_access_token";

export function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function getCustomerAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get(customerSessionCookie)?.value ?? null;
}

export async function proxyCustomerApi<T>(
  path: string,
  options?: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
  },
): Promise<{ response: Response; payload: T | { message?: string } | null }> {
  const token = await getCustomerAccessToken();

  if (!token) {
    return {
      response: new Response(null, { status: 401 }),
      payload: { message: "Please sign in to continue." },
    };
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: options?.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    });

    const payload = response.status === 204 ? null : await response.json();

    return {
      response,
      payload: payload as T | { message?: string } | null,
    };
  } catch {
    return {
      response: new Response(null, { status: 500 }),
      payload: { message: "Unable to reach the API." },
    };
  }
}

export function jsonFromProxyResult<T>(input: {
  response: Response;
  payload: T | { message?: string } | null;
}) {
  if (!input.response.ok) {
    const message =
      (input.payload as { message?: string } | null)?.message ??
      "Unable to complete the request.";

    return NextResponse.json({ message }, { status: input.response.status });
  }

  return NextResponse.json(input.payload ?? { success: true });
}
