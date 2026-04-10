import { cookies } from "next/headers";

function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? "http://localhost:3002/api/v1";
}

async function getCustomerAccessToken() {
  const cookieStore = await cookies();
  return cookieStore.get("customer_access_token")?.value ?? null;
}

async function hasToken() {
  return Boolean(await getCustomerAccessToken());
}

async function fetchCustomerApi<T>(path: string): Promise<T | null> {
  const token = await getCustomerAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export type CustomerProfile = {
  id: string;
  fullName: string;
  email: string;
  role: string;
  profile: {
    preferredSize: string | null;
  } | null;
  images: Array<{
    id: string;
    storageUrl: string;
    mimeType: string;
    isPrimary: boolean;
  }>;
};

export type TryOnRequestSummary = {
  id: string;
  status: string;
  failureReason: string | null;
  processingTimeMs: number | null;
  createdAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
  };
  userImage: {
    id: string;
    storageUrl: string;
    mimeType: string;
    isPrimary: boolean;
  };
  result: {
    id: string;
    outputUrl: string;
    metadataJson: unknown;
  } | null;
};

export async function getCustomerProfile() {
  const isAuthenticated = await hasToken();
  const profile = await fetchCustomerApi<CustomerProfile>("/users/me/profile");

  return {
    profile,
    isAuthenticated,
  };
}

export async function getTryOnRequest(requestId: string) {
  const isAuthenticated = await hasToken();
  const request = await fetchCustomerApi<TryOnRequestSummary>(
    `/tryon/requests/${requestId}`,
  );

  return {
    request,
    isAuthenticated,
  };
}

export async function getTryOnRequests() {
  const isAuthenticated = await hasToken();
  const requests = await fetchCustomerApi<TryOnRequestSummary[]>("/tryon/requests");

  return {
    requests: requests ?? [],
    isAuthenticated,
  };
}
