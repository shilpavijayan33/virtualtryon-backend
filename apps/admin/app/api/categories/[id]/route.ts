import { proxyAdminApiRequest } from "../../../../lib/admin-proxy";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  return proxyAdminApiRequest(`/admin/categories/${id}`, {
    method: "PATCH",
    body,
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  return proxyAdminApiRequest(`/admin/categories/${id}`, {
    method: "DELETE",
  });
}
