import Link from "next/link";
import { TryOnQueueActions } from "../../components/tryon-queue-actions";
import {
  getAdminTryOnHealth,
  getAdminTryOnRequests,
  getAdminTryOnStats,
} from "../../lib/admin-api";

function formatStatus(value: string) {
  return value.toLowerCase().replace(/_/g, " ");
}

function tryonBadge(status: string) {
  const s = status.toLowerCase().replace(/_/g, "");
  if (s === "completed") return "status-badge status-completed";
  if (s === "failed") return "status-badge status-failed";
  if (s === "processing") return "status-badge status-processing";
  if (s === "queued") return "status-badge status-queued";
  return "status-badge status-pending";
}

export default async function TryOnAdminPage() {
  const [
    { requests, isFallback },
    { health, isFallback: healthFallback },
    { stats, isFallback: statsFallback },
  ] = await Promise.all([
    getAdminTryOnRequests(),
    getAdminTryOnHealth(),
    getAdminTryOnStats(),
  ]);

  return (
    <main className="stack-gap">
      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Inference Ops</p>
            <h1>Try-On Requests</h1>
            <p className="section-copy">
              Review generated previews, spot failures, and track processing time for
              the try-on pipeline.
            </p>
            {isFallback ? (
              <p className="data-note">
                Showing fallback try-on data while the authenticated admin read is unavailable.
              </p>
            ) : null}
          </div>
          <TryOnQueueActions />
        </div>
      </section>

      <section className="stats-grid three-up">
        <article className="stat-card">
          <span>Completed</span>
          <strong>{stats.completed}</strong>
          <p>Preview requests that returned a result image.</p>
        </article>
        <article className="stat-card">
          <span>Failed</span>
          <strong>{stats.failed}</strong>
          <p>Requests that need model, asset, or service investigation.</p>
        </article>
        <article className="stat-card">
          <span>Pending</span>
          <strong>{stats.queued + stats.processing}</strong>
          <p>Requests still moving through the processing lifecycle.</p>
        </article>
      </section>

      <section className="stats-grid three-up">
        <article className="stat-card">
          <span>Queued</span>
          <strong>{stats.queued}</strong>
          <p>Requests waiting for the worker to claim them.</p>
        </article>
        <article className="stat-card">
          <span>Processing</span>
          <strong>{stats.processing}</strong>
          <p>Requests currently being executed by the try-on runtime.</p>
        </article>
        <article className="stat-card">
          <span>Average Runtime</span>
          <strong>
            {stats.averageProcessingTimeMs
              ? `${stats.averageProcessingTimeMs} ms`
              : "Not available"}
          </strong>
          <p>
            {stats.maxProcessingTimeMs
              ? `Max observed runtime: ${stats.maxProcessingTimeMs} ms.`
              : "No completed runtime samples yet."}
          </p>
        </article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Service Health</p>
            <h3>Try-On Runtime</h3>
            <p className="section-copy">
              Provider status, readiness, and runtime mode for the Python try-on service.
            </p>
            {healthFallback || statsFallback ? (
              <p className="data-note">
                Showing fallback operations data because the live try-on admin metrics are unavailable.
              </p>
            ) : null}
          </div>
        </div>
        <div className="stats-grid three-up">
          <article className="stat-card">
            <span>Status</span>
            <strong>{health.status}</strong>
            <p>Provider reports whether the runtime is ready, degraded, or offline.</p>
          </article>
          <article className="stat-card">
            <span>Provider</span>
            <strong>{health.provider}</strong>
            <p>{health.note ?? "No additional provider note was returned."}</p>
          </article>
          <article className="stat-card">
            <span>Device</span>
            <strong>{health.device ?? "Not set"}</strong>
            <p>{health.ready ? "Runtime is ready to accept requests." : "Runtime is not ready yet."}</p>
          </article>
        </div>
      </section>

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Processing</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>{request.productName}</td>
                  <td>{request.customer}</td>
                  <td><span className={tryonBadge(request.status)}>{formatStatus(request.status)}</span></td>
                  <td>
                    {request.processingTimeMs ? `${request.processingTimeMs} ms` : "Not available"}
                  </td>
                  <td>
                    <Link className="table-link" href={`/try-on/${request.id}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
