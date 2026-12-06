import { apiFetch } from "./client";
import { PaymentMethod } from "./types";
import type {
  PaymentDto,
  AuthResponse,
  MembershipRequestDto,
  UserDto,
  AddressDto,
  FeedDto,
  NewsDto,
  BibleSchoolRoomDto,
  MinistryDto,
  EventListItemDto,
  EventDetailDto,
  EventFieldOptionDto,
  MyRegistrationDto,
  EventRegistrationDto,
  RegistrationValueDto,
  CheckInTokenDto,
  CheckInResultDto,
} from "./types";

export const authApi = {
  register: (fullName: string, email: string, password: string) =>
    apiFetch<AuthResponse>("/api/v1/auth/register", {
      method: "POST",
      auth: false,
      body: { fullName, email, password },
    }),

  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/api/v1/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
    }),

  // Refresh e logout usam o cookie HttpOnly (enviado por credentials:"include"); sem corpo.
  refresh: () =>
    apiFetch<AuthResponse>("/api/v1/auth/refresh", {
      method: "POST",
      auth: false,
      retryOnUnauthorized: false, // sem cookie válido = 401 definitivo (não recorrer)
    }),

  logout: () =>
    apiFetch<void>("/api/v1/auth/logout", {
      method: "POST",
      auth: false,
    }),
};

export interface UpdateProfileInput {
  fullName: string;
  phone?: string | null;
  cpf?: string | null;
  address?: AddressDto | null;
}

export const usersApi = {
  me: () => apiFetch<UserDto>("/api/v1/users/me"),
  updateMe: (input: UpdateProfileInput) =>
    apiFetch<UserDto>("/api/v1/users/me", { method: "PUT", body: input }),
  changeRole: (userId: string, roleName: string) =>
    apiFetch<UserDto>(`/api/v1/users/${userId}/role`, { method: "PUT", body: { roleName } }),
};

export const feedApi = {
  // auth padrão: envia o token se houver (membros veem conteúdo exclusivo); funciona anônimo também.
  get: () => apiFetch<FeedDto>("/api/v1/feed"),
};

export interface NewsInput {
  title: string;
  summary?: string | null;
  body: string;
  imageUrl?: string | null;
  membersOnly: boolean;
  publish: boolean;
}

export const newsApi = {
  getById: (id: string) => apiFetch<NewsDto>(`/api/v1/news/${id}`),
  listAll: () => apiFetch<NewsDto[]>("/api/v1/news"),
  create: (input: NewsInput) => apiFetch<NewsDto>("/api/v1/news", { method: "POST", body: input }),
  update: (id: string, input: NewsInput) =>
    apiFetch<NewsDto>(`/api/v1/news/${id}`, { method: "PUT", body: input }),
  remove: (id: string) => apiFetch<void>(`/api/v1/news/${id}`, { method: "DELETE" }),
};

export interface BibleSchoolRoomInput {
  name: string;
  ageGroup?: string | null;
  teacher?: string | null;
  schedule?: string | null;
  location?: string | null;
  displayOrder: number;
}

export const bibleSchoolApi = {
  list: () => apiFetch<BibleSchoolRoomDto[]>("/api/v1/bible-school", { auth: false }),
  create: (input: BibleSchoolRoomInput) =>
    apiFetch<BibleSchoolRoomDto>("/api/v1/bible-school", { method: "POST", body: input }),
  update: (id: string, input: BibleSchoolRoomInput) =>
    apiFetch<BibleSchoolRoomDto>(`/api/v1/bible-school/${id}`, { method: "PUT", body: input }),
  remove: (id: string) => apiFetch<void>(`/api/v1/bible-school/${id}`, { method: "DELETE" }),
};

export interface MinistryInput {
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  leaders?: string | null;
  viceLeaders?: string | null;
}

export const ministriesApi = {
  list: () => apiFetch<MinistryDto[]>("/api/v1/ministries"),
  create: (input: MinistryInput) =>
    apiFetch<MinistryDto>("/api/v1/ministries", { method: "POST", body: input }),
  update: (id: string, input: MinistryInput) =>
    apiFetch<MinistryDto>(`/api/v1/ministries/${id}`, { method: "PUT", body: input }),
  remove: (id: string) => apiFetch<void>(`/api/v1/ministries/${id}`, { method: "DELETE" }),
  subscribe: (id: string) => apiFetch<void>(`/api/v1/ministries/${id}/subscribe`, { method: "POST" }),
  unsubscribe: (id: string) => apiFetch<void>(`/api/v1/ministries/${id}/subscribe`, { method: "DELETE" }),
};

export interface EventFormFieldInput {
  fieldKey: string;
  label?: string | null;
  required: boolean;
  displayOrder: number;
}

export interface EventInput {
  title: string;
  description?: string | null;
  location?: string | null;
  startsAtUtc: string;
  endsAtUtc?: string | null;
  imageUrl?: string | null;
  capacity?: number | null;
  isPaid: boolean;
  price?: number | null;
  publish: boolean;
  formFields: EventFormFieldInput[];
}

export const eventsApi = {
  list: () => apiFetch<EventListItemDto[]>("/api/v1/events", { auth: false }),
  getById: (id: string) => apiFetch<EventDetailDto>(`/api/v1/events/${id}`),
  fieldCatalog: () => apiFetch<EventFieldOptionDto[]>("/api/v1/events/field-catalog"),
  managed: () => apiFetch<EventListItemDto[]>("/api/v1/events/managed"),
  create: (input: EventInput) => apiFetch<EventDetailDto>("/api/v1/events", { method: "POST", body: input }),
  update: (id: string, input: EventInput) =>
    apiFetch<EventDetailDto>(`/api/v1/events/${id}`, { method: "PUT", body: input }),
  remove: (id: string) => apiFetch<void>(`/api/v1/events/${id}`, { method: "DELETE" }),
  register: (id: string, values: RegistrationValueDto[]) =>
    apiFetch<MyRegistrationDto>(`/api/v1/events/${id}/register`, { method: "POST", body: { values } }),
  cancelRegistration: (id: string) => apiFetch<void>(`/api/v1/events/${id}/register`, { method: "DELETE" }),
  myRegistrations: () => apiFetch<MyRegistrationDto[]>("/api/v1/events/registrations/mine"),
  registrations: (id: string) => apiFetch<EventRegistrationDto[]>(`/api/v1/events/${id}/registrations`),
  myCheckInToken: (id: string) => apiFetch<CheckInTokenDto>(`/api/v1/events/${id}/my-checkin-token`),
  checkIn: (token: string) => apiFetch<CheckInResultDto>("/api/v1/events/checkin", { method: "POST", body: { token } }),
  registrationsCsvPath: (id: string) => `/api/v1/events/${id}/registrations/export`,
  startPayment: (registrationId: string, method: PaymentMethod) =>
    apiFetch<PaymentDto>(`/api/v1/events/registrations/${registrationId}/payment`, {
      method: "POST",
      body: { method },
    }),
  getPayment: (registrationId: string) =>
    apiFetch<PaymentDto>(`/api/v1/events/registrations/${registrationId}/payment`),
  confirmPayment: (paymentId: string) =>
    apiFetch<PaymentDto>(`/api/v1/events/payments/${paymentId}/confirm`, { method: "POST" }),
};

export const membershipApi = {
  request: (message?: string) =>
    apiFetch<MembershipRequestDto>("/api/v1/membership/requests", {
      method: "POST",
      body: { message: message ?? null },
    }),
  pending: () => apiFetch<MembershipRequestDto[]>("/api/v1/membership/requests/pending"),
  approve: (id: string) =>
    apiFetch<MembershipRequestDto>(`/api/v1/membership/requests/${id}/approve`, { method: "POST" }),
  reject: (id: string, reason?: string) =>
    apiFetch<MembershipRequestDto>(`/api/v1/membership/requests/${id}/reject`, {
      method: "POST",
      body: { reason: reason ?? null },
    }),
};
