const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:3000/api" : "/api");

export class ApiError extends Error {
  readonly status: number;

  constructor(response: Response) {
    super(`Request failed (${response.status})`);
    this.status = response.status;
  }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, options);
  if (!response.ok) throw new ApiError(response);
  if (response.status === 204) return undefined as T;
  return response.json();
}
