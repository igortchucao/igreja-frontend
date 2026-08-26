// Decodifica o payload do JWT (sem validar assinatura — validação é responsabilidade do backend).
// Usado apenas para exibição/guarda de UI (extrair permissões ao recarregar a página).

interface JwtPayload {
  sub?: string;
  perm?: string | string[];
  exp?: number;
}

function base64UrlDecode(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  if (typeof atob === "function") return atob(padded);
  return Buffer.from(padded, "base64").toString("binary");
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split(".");
    if (!payload) return null;
    const json = decodeURIComponent(
      base64UrlDecode(payload)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

export function permissionsFromToken(token: string): string[] {
  const payload = decodeJwt(token);
  if (!payload?.perm) return [];
  return Array.isArray(payload.perm) ? payload.perm : [payload.perm];
}
