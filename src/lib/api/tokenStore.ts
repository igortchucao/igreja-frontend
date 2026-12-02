// Armazenamento do access token no cliente (A3).
//
// O access token (curto, ~15min) fica APENAS em memória — nunca em localStorage —,
// então um XSS não consegue persistir/roubar a sessão. O refresh token vive só num
// cookie HttpOnly (inacessível ao JS); ao recarregar a página a app chama
// /auth/refresh (o cookie vai automaticamente) para obter um novo access token.

let accessToken: string | null = null;

export const tokenStore = {
  getAccessToken: () => accessToken,
  set(token: string) {
    accessToken = token;
  },
  clear() {
    accessToken = null;
  },
};
