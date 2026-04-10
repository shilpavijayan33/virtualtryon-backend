import { NextResponse } from "next/server";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

export async function GET() {
  try {
    const response = await fetch(`${getApiBaseUrl()}/collections`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return NextResponse.json([], { status: response.status });
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
