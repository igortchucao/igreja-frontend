import { ApiError } from "./types";

/** Extrai uma mensagem amigável de um erro (inclui o primeiro erro de validação, se houver). */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.errors) {
      const first = Object.values(err.errors)[0]?.[0];
      if (first) return first;
    }
    return err.message;
  }
  if (err instanceof Error) return err.message;
  return "Ocorreu um erro inesperado.";
}
