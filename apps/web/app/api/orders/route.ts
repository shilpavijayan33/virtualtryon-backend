import { jsonFromProxyResult, proxyCustomerApi } from "../../../lib/customer-session";

export async function GET() {
  const result = await proxyCustomerApi("/orders");
  return jsonFromProxyResult(result);
}
