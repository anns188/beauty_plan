const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3000/api" : "/api");

export class ApiError extends Error {
  readonly status: number;

  readonly code?: string;

  constructor(response: Response, code?: string) {
    super(`Request failed (${response.status})`);
    this.status = response.status;
    this.code = code;
  }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) {
    const body = response.status === 403 ? await response.json().catch(() => null) : null;
    throw new ApiError(response, typeof body?.code === "string" ? body.code : undefined);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
