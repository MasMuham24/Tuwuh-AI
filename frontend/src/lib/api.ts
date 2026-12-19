import type {
  Diagnosis,
  Disease,
  PaginatedResponse,
  Plant,
  TokenResponse,
  User,
} from "../types/api";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://127.0.0.1:8000";

const TOKEN_STORAGE_KEY = "tuwuhai_access_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function resolveImageUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  withAuth = false,
): Promise<T> {
  const headers = new Headers(options.headers);

  if (withAuth) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Terjadi kesalahan (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // Ignore JSON parse error
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

export async function login(
  email: string,
  password: string,
): Promise<TokenResponse> {
  return request<TokenResponse>("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  return request<User>("/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
}

export async function fetchMe(): Promise<User> {
  return request<User>("/api/v1/auth/me", {}, true);
}

export async function fetchPlants(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<PaginatedResponse<Plant>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search?.trim()) query.set("search", params.search.trim());
  const qs = query.toString();
  return request<PaginatedResponse<Plant>>(`/api/v1/plants${qs ? `?${qs}` : ""}`);
}

export async function fetchDiseases(params?: {
  page?: number;
  limit?: number;
  plant_id?: number;
  search?: string;
}): Promise<PaginatedResponse<Disease>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.plant_id) query.set("plant_id", String(params.plant_id));
  if (params?.search?.trim()) query.set("search", params.search.trim());
  const qs = query.toString();
  return request<PaginatedResponse<Disease>>(
    `/api/v1/diseases${qs ? `?${qs}` : ""}`,
  );
}

export async function createDiagnosis(payload: {
  image: File;
  plant_id?: number | null;
  plant_name?: string;
  symptoms_description?: string;
}): Promise<Diagnosis> {
  const formData = new FormData();
  formData.append("image", payload.image);
  if (payload.plant_id) {
    formData.append("plant_id", String(payload.plant_id));
  }
  if (payload.plant_name?.trim()) {
    formData.append("plant_name", payload.plant_name.trim());
  }
  if (payload.symptoms_description?.trim()) {
    formData.append(
      "symptoms_description",
      payload.symptoms_description.trim(),
    );
  }

  return request<Diagnosis>(
    "/api/v1/diagnoses",
    {
      method: "POST",
      body: formData,
    },
    true,
  );
}

export async function fetchDiagnoses(params?: {
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Diagnosis>> {
  const query = new URLSearchParams();
  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return request<PaginatedResponse<Diagnosis>>(
    `/api/v1/diagnoses${qs ? `?${qs}` : ""}`,
    {},
    true,
  );
}
