// Estado de sessão do modo mock (ver ./resolver.ts).
//
// No modo mock não há cookie HttpOnly nem backend para validar o refresh token.
// Para que o UX possa percorrer TODOS os estados (deslogado -> login -> logado,
// e que a sessão sobreviva ao F5), guardamos só um flag em localStorage. Isto é
// exclusivo do sandbox de mock — a app real continua usando access token em
// memória + cookie HttpOnly (ver ../tokenStore.ts).

const KEY = "igreja.mockSession";

/** Há uma sessão mockada ativa? (usado pelo /auth/refresh mockado na re-hidratação). */
export function hasMockSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function startMockSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, "1");
  } catch {
    /* localStorage indisponível (modo privado etc.) — segue sem persistir */
  }
}

export function clearMockSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
