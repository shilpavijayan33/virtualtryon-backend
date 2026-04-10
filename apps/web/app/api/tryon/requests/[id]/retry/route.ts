import { jsonFromProxyResult, proxyCustomerApi } from "../../../../../../lib/customer-session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const result = await proxyCustomerApi(`/tryon/requests/${id}/retry`, {
    method: "POST",
  });
  return jsonFromProxyResult(result);
}
