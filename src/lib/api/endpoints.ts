import { apiFetch } from "./client";
import type { AuthResponse, MembershipRequestDto, UserDto, AddressDto } from "./types";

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

  logout: (refreshToken: string) =>
    apiFetch<void>("/api/v1/auth/logout", {
      method: "POST",
      auth: false,
      body: { refreshToken },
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
