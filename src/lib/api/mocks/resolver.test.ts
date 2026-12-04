import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resolveMock } from "./resolver";
import { ApiError } from "../types";
import type { AuthResponse, FeedDto, NewsDto, EventDetailDto } from "../types";

// O resolver usa window.localStorage (via ./session) para lembrar o login.
// O projeto "unit" roda em Node, então fornecemos um localStorage de mentira.
function installLocalStorage() {
  const store = new Map<string, string>();
  const ls = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  };
  vi.stubGlobal("window", { localStorage: ls });
}

beforeEach(() => installLocalStorage());
afterEach(() => vi.unstubAllGlobals());

describe("resolveMock — autenticação", () => {
  it("login inicia a sessão e devolve a resposta de auth com permissões", async () => {
    const res = await resolveMock<AuthResponse>("POST", "/api/v1/auth/login", {
      email: "x@y.z",
      password: "qualquer",
    });
    expect(res.accessToken).toBeTruthy();
    expect(res.user.roles).toContain("Presidente");
    expect(res.permissions).toContain("events.manage.any");
  });

  it("refresh sem sessão lança 401", async () => {
    await expect(resolveMock("POST", "/api/v1/auth/refresh", undefined)).rejects.toMatchObject({
      status: 401,
    });
  });

  it("refresh depois do login devolve a sessão", async () => {
    await resolveMock("POST", "/api/v1/auth/login", { email: "a", password: "b" });
    const res = await resolveMock<AuthResponse>("POST", "/api/v1/auth/refresh", undefined);
    expect(res.user.email).toContain("@");
  });

  it("logout encerra a sessão (refresh seguinte dá 401)", async () => {
    await resolveMock("POST", "/api/v1/auth/login", { email: "a", password: "b" });
    await resolveMock("POST", "/api/v1/auth/logout", undefined);
    await expect(resolveMock("POST", "/api/v1/auth/refresh", undefined)).rejects.toBeInstanceOf(
      ApiError,
    );
  });
});

describe("resolveMock — leituras", () => {
  it("feed devolve seções de notícias e eventos", async () => {
    const feed = await resolveMock<FeedDto>("GET", "/api/v1/feed", undefined);
    const keys = feed.sections.map((s) => s.key);
    expect(keys).toEqual(expect.arrayContaining(["news", "events"]));
  });

  it("lista de notícias e busca por id", async () => {
    const list = await resolveMock<NewsDto[]>("GET", "/api/v1/news", undefined);
    expect(list.length).toBeGreaterThan(0);
    const one = await resolveMock<NewsDto>("GET", `/api/v1/news/${list[0].id}`, undefined);
    expect(one.id).toBe(list[0].id);
  });

  it("notícia inexistente lança 404", async () => {
    await expect(
      resolveMock("GET", "/api/v1/news/nao-existe", undefined),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("detalhe de evento existente e inexistente", async () => {
    const list = await resolveMock<Array<{ id: string }>>("GET", "/api/v1/events", undefined);
    const detail = await resolveMock<EventDetailDto>("GET", `/api/v1/events/${list[0].id}`, undefined);
    expect(detail.formFields.length).toBeGreaterThan(0);
    await expect(
      resolveMock("GET", "/api/v1/events/xxxx", undefined),
    ).rejects.toMatchObject({ status: 404 });
  });

  it("ignora query string ao casar a rota", async () => {
    const feed = await resolveMock<FeedDto>("GET", "/api/v1/feed?x=1", undefined);
    expect(feed.sections.length).toBeGreaterThan(0);
  });
});

describe("resolveMock — escritas", () => {
  it("criar notícia ecoa um objeto com id e publicação", async () => {
    const created = await resolveMock<NewsDto>("POST", "/api/v1/news", {
      title: "Teste",
      body: "corpo",
      membersOnly: false,
      publish: true,
    });
    expect(created.id).toBeTruthy();
    expect(created.isPublished).toBe(true);
    expect(created.publishedAtUtc).not.toBeNull();
  });

  it("inscrição em evento devolve registro pendente de pagamento", async () => {
    const reg = await resolveMock<{ status: number; eventId: string }>(
      "POST",
      "/api/v1/events/40000000-0000-0000-0000-000000000001/register",
      { values: [] },
    );
    expect(reg.status).toBe(0);
    expect(reg.eventId).toBe("40000000-0000-0000-0000-000000000001");
  });
});

describe("resolveMock — rota não mapeada", () => {
  it("lança 404 descritivo", async () => {
    await expect(
      resolveMock("GET", "/api/v1/rota/inexistente", undefined),
    ).rejects.toMatchObject({ status: 404 });
  });
});
