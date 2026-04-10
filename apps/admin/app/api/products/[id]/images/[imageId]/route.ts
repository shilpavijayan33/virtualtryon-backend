import { proxyAdminApiRequest } from "../../../../../../lib/admin-proxy";

type RouteContext = {
  params: Promise<{
    id: string;
    imageId: string;
  }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const { id, imageId } = await context.params;

  return proxyAdminApiRequest(`/admin/products/${id}/images/${imageId}`, {
    method: "DELETE",
  });
}
