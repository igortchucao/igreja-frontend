import { tokenStore } from "./tokenStore";

// Fallback de dev: usado apenas quando NEXT_PUBLIC_API_URL não está definida (ex.: sem .env.local).
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5054";

/**
 * Baixa um arquivo protegido (envia o Bearer token), obtém o blob e dispara o download
 * no navegador. Usado para o CSV de inscritos.
 */
export async function downloadAuthenticated(path: string, fallbackName: string): Promise<void> {
  const token = tokenStore.getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(`Falha ao baixar (${res.status}).`);

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="?([^"]+)"?/);
  const name = match?.[1] ?? fallbackName;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
