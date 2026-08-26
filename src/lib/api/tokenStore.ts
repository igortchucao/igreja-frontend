// Armazenamento de tokens no cliente.
//
// NOTA DE SEGURANÇA: a spec recomenda guardar o refresh token em cookie HttpOnly+Secure.
// Nesta fase (dev local), a API retorna os tokens no corpo e os guardamos em localStorage
// para simplicidade e compatibilidade com WebView. Trocar por cookie HttpOnly ao endurecer
// o ambiente de produção (ver README).

const ACCESS_KEY = "igreja.accessToken";
const REFRESH_KEY = "igreja.refreshToken";

function safeGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage indisponível (modo privado etc.) — ignora */
  }
}

export const tokenStore = {
  getAccessToken: () => safeGet(ACCESS_KEY),
  getRefreshToken: () => safeGet(REFRESH_KEY),
  set(accessToken: string, refreshToken: string) {
    safeSet(ACCESS_KEY, accessToken);
    safeSet(REFRESH_KEY, refreshToken);
  },
  clear() {
    safeSet(ACCESS_KEY, null);
    safeSet(REFRESH_KEY, null);
  },
};
