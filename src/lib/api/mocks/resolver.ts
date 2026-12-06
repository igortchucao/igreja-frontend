// Roteador do fallback de mock: traduz (método, path, body) para dados de teste.
//
// Chamado só por ../client.ts quando o backend está fora do ar (falha de rede).
// Espelha o contrato /api/v1: devolve objetos no formato dos DTOs de ../types.ts
// ou lança ApiError (401/404) como o backend faria. As escritas (POST/PUT/DELETE
// de administração) ecoam um objeto plausível, mas NÃO persistem entre reloads —
// é um sandbox visual, não um backend.

import { ApiError } from "../types";
import type { NewsDto, MinistryDto, BibleSchoolRoomDto, EventDetailDto } from "../types";
import {
  mockUser,
  mockAuthResponse,
  mockFeed,
  mockNews,
  mockBibleSchoolRooms,
  mockMinistries,
  mockEvents,
  mockEventDetails,
  mockFieldCatalog,
  mockMyRegistrations,
  mockPendingRequests,
} from "./fixtures";
import { hasMockSession, startMockSession, clearMockSession } from "./session";

function newId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    /* ignore */
  }
  return `mock-${Math.random().toString(36).slice(2)}`;
}

/** Casa o path contra um padrão com :params. Retorna os params ou null. */
function match(path: string, pattern: string): Record<string, string> | null {
  const pathParts = path.split("/").filter(Boolean);
  const patParts = pattern.split("/").filter(Boolean);
  if (pathParts.length !== patParts.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < patParts.length; i++) {
    const p = patParts[i];
    if (p.startsWith(":")) {
      params[p.slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (p !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

type Body = Record<string, unknown> | undefined;

/**
 * Resolve uma chamada no modo mock. `method` em maiúsculas, `path` começando em
 * "/api/v1" (sem a origem) e sem query string.
 */
export async function resolveMock<T>(method: string, rawPath: string, body: unknown): Promise<T> {
  const path = rawPath.split("?")[0];
  const b = (body ?? undefined) as Body;
  const ok = <R>(value: R): Promise<T> => Promise.resolve(value as unknown as T);

  // ---- Autenticação ----
  if (method === "POST" && (path === "/api/v1/auth/login" || path === "/api/v1/auth/register")) {
    startMockSession();
    return ok(mockAuthResponse());
  }
  if (method === "POST" && path === "/api/v1/auth/refresh") {
    if (!hasMockSession()) throw new ApiError(401, "Sessão expirada.");
    return ok(mockAuthResponse());
  }
  if (method === "POST" && path === "/api/v1/auth/logout") {
    clearMockSession();
    return ok(undefined);
  }

  // ---- Usuário ----
  if (path === "/api/v1/users/me") {
    if (method === "GET") return ok(mockUser);
    if (method === "PUT") {
      return ok({
        ...mockUser,
        fullName: (b?.fullName as string) ?? mockUser.fullName,
        phone: (b?.phone as string | null) ?? mockUser.phone,
        cpf: mockUser.cpf, // CPF fica mascarado; edição real é no backend
        address: (b?.address as typeof mockUser.address) ?? mockUser.address,
      });
    }
  }
  {
    const m = match(path, "/api/v1/users/:id/role");
    if (m && method === "PUT") {
      return ok({ ...mockUser, roles: [(b?.roleName as string) ?? "Membro"] });
    }
  }

  // ---- Feed ----
  if (path === "/api/v1/feed" && method === "GET") return ok(mockFeed());

  // ---- Notícias ----
  if (path === "/api/v1/news") {
    if (method === "GET") return ok(mockNews);
    if (method === "POST") return ok(newsFromBody(b));
  }
  {
    const m = match(path, "/api/v1/news/:id");
    if (m) {
      if (method === "GET") {
        const found = mockNews.find((n) => n.id === m.id);
        if (!found) throw new ApiError(404, "Notícia não encontrada.");
        return ok(found);
      }
      if (method === "PUT") return ok({ ...newsFromBody(b), id: m.id });
      if (method === "DELETE") return ok(undefined);
    }
  }

  // ---- Escola Bíblica ----
  if (path === "/api/v1/bible-school") {
    if (method === "GET") return ok(mockBibleSchoolRooms);
    if (method === "POST") return ok(roomFromBody(b));
  }
  {
    const m = match(path, "/api/v1/bible-school/:id");
    if (m) {
      if (method === "PUT") return ok({ ...roomFromBody(b), id: m.id });
      if (method === "DELETE") return ok(undefined);
    }
  }

  // ---- Ministérios ----
  if (path === "/api/v1/ministries") {
    if (method === "GET") return ok(mockMinistries);
    if (method === "POST") return ok(ministryFromBody(b));
  }
  {
    const sub = match(path, "/api/v1/ministries/:id/subscribe");
    if (sub && (method === "POST" || method === "DELETE")) return ok(undefined);
    const m = match(path, "/api/v1/ministries/:id");
    if (m) {
      if (method === "PUT") return ok({ ...ministryFromBody(b), id: m.id });
      if (method === "DELETE") return ok(undefined);
    }
  }

  // ---- Eventos ----
  if (path === "/api/v1/events") {
    if (method === "GET") return ok(mockEvents);
    if (method === "POST") return ok(eventDetailFromBody(b, newId()));
  }
  if (path === "/api/v1/events/field-catalog" && method === "GET") return ok(mockFieldCatalog);
  if (path === "/api/v1/events/managed" && method === "GET") return ok(mockEvents);
  if (path === "/api/v1/events/registrations/mine" && method === "GET") return ok(mockMyRegistrations);
  if (path === "/api/v1/events/checkin" && method === "POST") {
    return ok({
      registrationId: newId(),
      eventTitle: mockEvents[0].title,
      participantName: mockUser.fullName,
      alreadyCheckedIn: false,
    });
  }
  {
    const pay = match(path, "/api/v1/events/payments/:id/confirm");
    if (pay && method === "POST") {
      return ok(paymentDto(pay.id, newId(), 1 /* Paid */));
    }
  }
  {
    const m = match(path, "/api/v1/events/registrations/:regId/payment");
    if (m) {
      // Pendente ao iniciar/consultar (PIX fictício); confirmação é outro endpoint.
      return ok(paymentDto(newId(), m.regId, 0 /* Pending */));
    }
  }
  {
    const reg = match(path, "/api/v1/events/:id/register");
    if (reg) {
      if (method === "POST") {
        const ev = mockEventDetails[reg.id] ?? mockEvents.find((e) => e.id === reg.id);
        return ok({
          registrationId: newId(),
          eventId: reg.id,
          eventTitle: ev?.title ?? "Evento",
          eventStartsAtUtc: ev?.startsAtUtc ?? new Date().toISOString(),
          eventLocation: ev?.location ?? null,
          status: 0, // PendingPayment
        });
      }
      if (method === "DELETE") return ok(undefined);
    }
    const regs = match(path, "/api/v1/events/:id/registrations");
    if (regs && method === "GET") return ok([]);
    const token = match(path, "/api/v1/events/:id/my-checkin-token");
    if (token && method === "GET") {
      return ok({ token: `mock-checkin-${token.id}`, expiresAtUtc: new Date(Date.now() + 60000).toISOString() });
    }
    const detail = match(path, "/api/v1/events/:id");
    if (detail && method === "GET") {
      const found = mockEventDetails[detail.id];
      if (!found) throw new ApiError(404, "Evento não encontrado.");
      return ok(found);
    }
    if (detail && method === "PUT") return ok(eventDetailFromBody(b, detail.id));
    if (detail && method === "DELETE") return ok(undefined);
  }

  // ---- Solicitações de membresia ----
  if (path === "/api/v1/membership/requests" && method === "POST") {
    return ok({
      id: newId(),
      userId: mockUser.id,
      userFullName: mockUser.fullName,
      userEmail: mockUser.email,
      status: 0, // Pending
      message: (b?.message as string | null) ?? null,
      createdAtUtc: new Date().toISOString(),
    });
  }
  if (path === "/api/v1/membership/requests/pending" && method === "GET") return ok(mockPendingRequests);
  {
    const ap = match(path, "/api/v1/membership/requests/:id/approve");
    if (ap && method === "POST") {
      const r = mockPendingRequests.find((x) => x.id === ap.id) ?? mockPendingRequests[0];
      return ok({ ...r, status: 1 /* Approved */ });
    }
    const rj = match(path, "/api/v1/membership/requests/:id/reject");
    if (rj && method === "POST") {
      const r = mockPendingRequests.find((x) => x.id === rj.id) ?? mockPendingRequests[0];
      return ok({ ...r, status: 2 /* Rejected */ });
    }
  }

  throw new ApiError(404, `[mock] Rota não mapeada: ${method} ${path}`);
}

// ---- Construtores de eco para escritas ----

function newsFromBody(b: Body): NewsDto {
  return {
    id: newId(),
    title: (b?.title as string) ?? "Nova notícia",
    summary: (b?.summary as string | null) ?? null,
    body: (b?.body as string) ?? "",
    imageUrl: (b?.imageUrl as string | null) ?? null,
    membersOnly: Boolean(b?.membersOnly),
    isPublished: Boolean(b?.publish),
    publishedAtUtc: b?.publish ? new Date().toISOString() : null,
    createdAtUtc: new Date().toISOString(),
  };
}

function roomFromBody(b: Body): BibleSchoolRoomDto {
  return {
    id: newId(),
    name: (b?.name as string) ?? "Nova sala",
    ageGroup: (b?.ageGroup as string | null) ?? null,
    teacher: (b?.teacher as string | null) ?? null,
    schedule: (b?.schedule as string | null) ?? null,
    location: (b?.location as string | null) ?? null,
    displayOrder: (b?.displayOrder as number) ?? 0,
  };
}

function ministryFromBody(b: Body): MinistryDto {
  return {
    id: newId(),
    name: (b?.name as string) ?? "Novo ministério",
    description: (b?.description as string | null) ?? null,
    imageUrl: (b?.imageUrl as string | null) ?? null,
    leaders: (b?.leaders as string | null) ?? null,
    viceLeaders: (b?.viceLeaders as string | null) ?? null,
    memberCount: 0,
    isSubscribed: false,
  };
}

function eventDetailFromBody(b: Body, id: string): EventDetailDto {
  const fields = Array.isArray(b?.formFields) ? (b!.formFields as Array<Record<string, unknown>>) : [];
  return {
    id,
    title: (b?.title as string) ?? "Novo evento",
    description: (b?.description as string | null) ?? null,
    location: (b?.location as string | null) ?? null,
    startsAtUtc: (b?.startsAtUtc as string) ?? new Date().toISOString(),
    endsAtUtc: (b?.endsAtUtc as string | null) ?? null,
    imageUrl: (b?.imageUrl as string | null) ?? null,
    isPaid: Boolean(b?.isPaid),
    price: (b?.price as number | null) ?? null,
    capacity: (b?.capacity as number | null) ?? null,
    registeredCount: 0,
    isPublished: Boolean(b?.publish),
    organizerId: mockUser.id,
    formFields: fields.map((f, i) => ({
      fieldKey: (f.fieldKey as string) ?? `campo${i}`,
      label: (f.label as string) ?? (f.fieldKey as string) ?? `Campo ${i + 1}`,
      required: Boolean(f.required),
      displayOrder: (f.displayOrder as number) ?? i + 1,
    })),
  };
}

function paymentDto(paymentId: string, registrationId: string, status: number) {
  return {
    paymentId,
    registrationId,
    amount: 50,
    method: 0, // Pix
    status,
    pixCopyPaste:
      status === 0
        ? "00020126580014br.gov.bcb.pix0136mock-chave-pix-demonstracao5204000053039865802BR"
        : null,
    expiresAtUtc: status === 0 ? new Date(Date.now() + 30 * 60000).toISOString() : null,
    paidAtUtc: status === 1 ? new Date().toISOString() : null,
  };
}
