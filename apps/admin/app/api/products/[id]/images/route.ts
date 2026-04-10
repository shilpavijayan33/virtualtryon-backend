import { proxyAdminApiRequest } from "../../../../../lib/admin-proxy";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  return proxyAdminApiRequest(`/admin/products/${id}/images`, {
    method: "POST",
    body,
  });
}
