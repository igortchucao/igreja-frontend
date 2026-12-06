import { ApiError } from "./types";
import { tokenStore } from "./tokenStore";
import { resolveMock } from "./mocks/resolver";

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

/** Renova o access token usando o refresh token do cookie HttpOnly. Retorna true se renovou. */
async function tryRefresh(): Promise<boolean> {
  const res = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    credentials: "include", // envia o cookie HttpOnly do refresh token
  });

  if (!res.ok) {
    tokenStore.clear();
    return false;
  }

  const data = await res.json();
  tokenStore.set(data.accessToken);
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

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include", // recebe/envia o cookie HttpOnly do refresh token
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Backend fora do ar: automaticamente usa os dados de teste do repo (src/lib/api/mocks).
    // Só cai aqui em falha de REDE (backend não respondeu). Erros HTTP (4xx/5xx) de um
    // backend no ar seguem normalmente, sem mascarar com mock.
    return resolveMock<T>(method.toUpperCase(), path, body);
  }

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
