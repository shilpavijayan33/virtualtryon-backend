import { proxyAdminApiRequest } from "../../../../../lib/admin-proxy";

export async function POST() {
  return proxyAdminApiRequest("/tryon/admin/actions/requeue-failed", {
    method: "POST",
  });
}
