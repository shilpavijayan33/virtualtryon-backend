import { proxyAdminApiRequest } from "../../../../../lib/admin-proxy";

export async function POST() {
  return proxyAdminApiRequest("/tryon/admin/actions/recover-stale", {
    method: "POST",
  });
}
