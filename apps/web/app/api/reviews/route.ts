import { NextResponse } from "next/server";
import { jsonFromProxyResult, proxyCustomerApi } from "@/lib/customer-session";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/reviews?productId=${productId ?? ""}`,
      { cache: "no-store" },
    );
    if (!response.ok) return NextResponse.json([]);
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const result = await proxyCustomerApi("/reviews", {
    method: "POST",
    body,
  });
  return jsonFromProxyResult(result);
}
