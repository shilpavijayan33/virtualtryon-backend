import { jsonFromProxyResult, proxyCustomerApi } from "../../../../lib/customer-session";

export async function GET() {
  const result = await proxyCustomerApi("/tryon/requests");
  return jsonFromProxyResult(result);
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const result = await proxyCustomerApi("/tryon/requests", {
    method: "POST",
    body,
  });

  return jsonFromProxyResult(result);
}
