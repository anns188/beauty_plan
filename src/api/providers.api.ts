import type { ApiProvider, ProviderAvailability } from "../types/provider";
import { request } from "./apiClient";

export const fetchProviders = () => request<ApiProvider[]>("/providers");

export function fetchProviderAvailability(
  providerId: string,
  date: string,
  service: string,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ date, service });
  return request<ProviderAvailability>(
    `/providers/${encodeURIComponent(providerId)}/availability?${params}`,
    { signal },
  );
}
