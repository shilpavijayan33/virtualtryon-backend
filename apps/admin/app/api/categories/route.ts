import { proxyAdminApiRequest } from "../../../lib/admin-proxy";

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  return proxyAdminApiRequest("/admin/categories", {
    method: "POST",
    body,
  });
}
