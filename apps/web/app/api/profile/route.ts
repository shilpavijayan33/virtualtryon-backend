import { jsonFromProxyResult, proxyCustomerApi } from "../../../lib/customer-session";

export async function GET() {
  const result = await proxyCustomerApi("/users/me/profile");
  return jsonFromProxyResult(result);
}

export async function PATCH(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const result = await proxyCustomerApi("/users/me/profile", {
    method: "PATCH",
    body,
  });

  return jsonFromProxyResult(result);
}
