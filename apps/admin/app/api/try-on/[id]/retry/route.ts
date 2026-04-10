import { proxyAdminApiRequest } from "../../../../../lib/admin-proxy";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return proxyAdminApiRequest(`/tryon/admin/requests/${id}/retry`, {
    method: "POST",
  });
}
