import { jsonFromProxyResult, proxyCustomerApi } from "../../../../lib/customer-session";

export async function GET() {
  const result = await proxyCustomerApi<{
    id: string;
    fullName: string;
    email: string;
    role: string;
  }>("/auth/me");

  return jsonFromProxyResult(result);
}
