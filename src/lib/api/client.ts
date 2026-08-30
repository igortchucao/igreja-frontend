import { ApiError } from "./types";
import { tokenStore } from "./tokenStore";

// Fallback de dev: usado apenas quando NEXT_PUBLIC_API_URL não está definida (ex.: sem .env.local).
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5054";

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean; // anexar o access token (padrão: true)
  retryOnUnauthorized?: boolean; // controle interno de recursão
}

async function parseError(res: Response): Promise<ApiError> {
  let title = `Erro ${res.status}`;
  let errors: Record<string, string[]> | undefined;
  try {
    const data = await res.json();
    if (data?.title) title = data.title;
    if (data?.errors) errors = data.errors;
  } catch {
    /* corpo vazio ou não-JSON */
  }
  return new ApiError(res.status, title, errors);
}

/** Tenta renovar o access token usando o refresh token. Retorna true se renovou. */
async function tryRefresh(): Promise<boolean> {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) return false;

  const res = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    tokenStore.clear();
    return false;
  }

  const data = await res.json();
  tokenStore.set(data.accessToken, data.refreshToken);
  return true;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, retryOnUnauthorized = true } = options;

  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = tokenStore.getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Access token expirado: tenta refresh uma vez e repete a requisição.
  if (res.status === 401 && auth && retryOnUnauthorized) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return apiFetch<T>(path, { ...options, retryOnUnauthorized: false });
    }
  }

  if (!res.ok) throw await parseError(res);

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
