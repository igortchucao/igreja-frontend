// Dados de teste servidos pelo fallback de mock (ver ./resolver.ts).
//
// Usados automaticamente quando o backend (igreja-backend) está fora do ar: permitem
// que o front rode e fique populado SEM backend — útil para trabalho de UX/visual.
// Todos os objetos espelham os DTOs do contrato em ../types.ts.

import {
  MembershipStatus,
  MembershipRequestStatus,
  EventRegistrationStatus,
  type AuthResponse,
  type UserDto,
  type NewsDto,
  type BibleSchoolRoomDto,
  type MinistryDto,
  type EventListItemDto,
  type EventDetailDto,
  type EventFieldOptionDto,
  type MyRegistrationDto,
  type MembershipRequestDto,
  type FeedDto,
} from "../types";

// Datas estáveis relativas a agora, para os eventos ficarem sempre "futuros".
const now = Date.now();
const dayMs = 24 * 60 * 60 * 1000;
const inDays = (d: number) => new Date(now + d * dayMs).toISOString();
const agoDays = (d: number) => new Date(now - d * dayMs).toISOString();

// Todas as permissões do sistema (espelha Permissions.cs do backend) — o presidente tem tudo.
export const ALL_PERMISSIONS: string[] = [
  "news.view.public",
  "news.view.members",
  "news.manage",
  "profile.manage",
  "membership.request",
  "membership.approve",
  "bibleschool.view",
  "bibleschool.manage",
  "churchpage.manage",
  "membershipdocs.manage",
  "songs.manage",
  "ministries.subscribe",
  "ministries.manage",
  "events.subscribe",
  "events.manage.own",
  "events.manage.any",
  "events.checkin",
  "fundraisings.manage",
  "kids.manage",
  "modules.toggle",
  "design.manage",
  "notifications.broadcast",
];

export const mockUser: UserDto = {
  id: "00000000-0000-0000-0000-000000000001",
  fullName: "Presidente (demonstração)",
  email: "presidente@demo.local",
  phone: "(11) 90000-0000",
  cpf: "***.***.***-00",
  address: {
    zipCode: "01001-000",
    street: "Praça da Sé",
    number: "100",
    city: "São Paulo",
    state: "SP",
  },
  membershipStatus: MembershipStatus.Active,
  roles: ["Presidente"],
};

export function mockAuthResponse(): AuthResponse {
  return {
    accessToken: "mock-access-token",
    accessTokenExpiresAtUtc: inDays(1),
    user: mockUser,
    permissions: ALL_PERMISSIONS,
  };
}

export const mockNews: NewsDto[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    title: "Culto de celebração neste domingo",
    summary: "Venha participar do nosso culto especial de celebração às 18h.",
    body: "<p>Neste domingo teremos um culto especial de celebração. Traga sua família e convidados. Haverá louvor, palavra e um momento de comunhão ao final.</p>",
    imageUrl: null,
    membersOnly: false,
    isPublished: true,
    publishedAtUtc: agoDays(1),
    createdAtUtc: agoDays(2),
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    title: "Reunião de líderes (exclusivo membros)",
    summary: "Alinhamento do trimestre com todos os líderes de ministério.",
    body: "<p>Reunião fechada para líderes. Pauta: planejamento do próximo trimestre, escalas e orçamento.</p>",
    imageUrl: null,
    membersOnly: true,
    isPublished: true,
    publishedAtUtc: agoDays(3),
    createdAtUtc: agoDays(4),
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    title: "Campanha do agasalho",
    summary: "Arrecadação de agasalhos durante todo o mês.",
    body: "<p>Estamos arrecadando agasalhos em bom estado. Deixe sua doação na recepção.</p>",
    imageUrl: null,
    membersOnly: false,
    isPublished: true,
    publishedAtUtc: agoDays(6),
    createdAtUtc: agoDays(7),
  },
];

export const mockBibleSchoolRooms: BibleSchoolRoomDto[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    name: "Classe de Crianças",
    ageGroup: "4 a 10 anos",
    teacher: "Ana Lima",
    schedule: "Domingo, 9h",
    location: "Sala 1",
    displayOrder: 1,
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    name: "Classe de Jovens",
    ageGroup: "15 a 25 anos",
    teacher: "Marcos Souza",
    schedule: "Domingo, 9h",
    location: "Sala 2",
    displayOrder: 2,
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    name: "Classe de Adultos",
    ageGroup: "26+ anos",
    teacher: "Pr. Carlos",
    schedule: "Domingo, 9h",
    location: "Templo",
    displayOrder: 3,
  },
];

export const mockMinistries: MinistryDto[] = [
  {
    id: "30000000-0000-0000-0000-000000000001",
    name: "Louvor e Adoração",
    description: "Equipe de música e técnica dos cultos.",
    imageUrl: null,
    leaders: "Débora Martins",
    viceLeaders: "Tiago Ferreira",
    memberCount: 18,
    isSubscribed: true,
  },
  {
    id: "30000000-0000-0000-0000-000000000002",
    name: "Infantil",
    description: "Cuidado e ensino das crianças durante os cultos.",
    imageUrl: null,
    leaders: "Ana Lima",
    viceLeaders: null,
    memberCount: 12,
    isSubscribed: false,
  },
  {
    id: "30000000-0000-0000-0000-000000000003",
    name: "Ação Social",
    description: "Projetos de apoio à comunidade.",
    imageUrl: null,
    leaders: "Roberto Dias",
    viceLeaders: "Juliana Alves",
    memberCount: 9,
    isSubscribed: false,
  },
];

export const mockEvents: EventListItemDto[] = [
  {
    id: "40000000-0000-0000-0000-000000000001",
    title: "Conferência de Famílias 2026",
    location: "Templo Sede",
    startsAtUtc: inDays(14),
    imageUrl: null,
    isPaid: true,
    price: 50,
    capacity: 200,
    registeredCount: 87,
    isPublished: true,
  },
  {
    id: "40000000-0000-0000-0000-000000000002",
    title: "Retiro de Jovens",
    location: "Chácara Betel",
    startsAtUtc: inDays(30),
    imageUrl: null,
    isPaid: true,
    price: 180,
    capacity: 60,
    registeredCount: 41,
    isPublished: true,
  },
  {
    id: "40000000-0000-0000-0000-000000000003",
    title: "Noite de Oração",
    location: "Templo Sede",
    startsAtUtc: inDays(5),
    imageUrl: null,
    isPaid: false,
    price: null,
    capacity: null,
    registeredCount: 23,
    isPublished: true,
  },
];

export const mockEventDetails: Record<string, EventDetailDto> = {
  "40000000-0000-0000-0000-000000000001": {
    id: "40000000-0000-0000-0000-000000000001",
    title: "Conferência de Famílias 2026",
    description:
      "Três dias de palestras, louvor e comunhão para toda a família. Inclui material e coffee break.",
    location: "Templo Sede",
    startsAtUtc: inDays(14),
    endsAtUtc: inDays(16),
    imageUrl: null,
    isPaid: true,
    price: 50,
    capacity: 200,
    registeredCount: 87,
    isPublished: true,
    organizerId: mockUser.id,
    formFields: [
      { fieldKey: "fullName", label: "Nome completo", required: true, displayOrder: 1 },
      { fieldKey: "phone", label: "Telefone", required: true, displayOrder: 2 },
      { fieldKey: "shirtSize", label: "Tamanho da camiseta", required: false, displayOrder: 3 },
    ],
  },
  "40000000-0000-0000-0000-000000000002": {
    id: "40000000-0000-0000-0000-000000000002",
    title: "Retiro de Jovens",
    description: "Fim de semana de retiro com hospedagem e alimentação inclusas.",
    location: "Chácara Betel",
    startsAtUtc: inDays(30),
    endsAtUtc: inDays(32),
    imageUrl: null,
    isPaid: true,
    price: 180,
    capacity: 60,
    registeredCount: 41,
    isPublished: true,
    organizerId: mockUser.id,
    formFields: [
      { fieldKey: "fullName", label: "Nome completo", required: true, displayOrder: 1 },
      { fieldKey: "phone", label: "Telefone", required: true, displayOrder: 2 },
    ],
  },
  "40000000-0000-0000-0000-000000000003": {
    id: "40000000-0000-0000-0000-000000000003",
    title: "Noite de Oração",
    description: "Um momento especial de oração e intercessão pela igreja e pela cidade.",
    location: "Templo Sede",
    startsAtUtc: inDays(5),
    endsAtUtc: null,
    imageUrl: null,
    isPaid: false,
    price: null,
    capacity: null,
    registeredCount: 23,
    isPublished: true,
    organizerId: mockUser.id,
    formFields: [
      { fieldKey: "fullName", label: "Nome completo", required: true, displayOrder: 1 },
    ],
  },
};

export const mockFieldCatalog: EventFieldOptionDto[] = [
  { key: "fullName", defaultLabel: "Nome completo", type: "text", options: null },
  { key: "phone", defaultLabel: "Telefone", type: "text", options: null },
  { key: "email", defaultLabel: "E-mail", type: "email", options: null },
  { key: "shirtSize", defaultLabel: "Tamanho da camiseta", type: "select", options: ["PP", "P", "M", "G", "GG"] },
  { key: "notes", defaultLabel: "Observações", type: "text", options: null },
];

export const mockMyRegistrations: MyRegistrationDto[] = [
  {
    registrationId: "50000000-0000-0000-0000-000000000001",
    eventId: "40000000-0000-0000-0000-000000000003",
    eventTitle: "Noite de Oração",
    eventStartsAtUtc: inDays(5),
    eventLocation: "Templo Sede",
    status: EventRegistrationStatus.Confirmed,
  },
  {
    registrationId: "50000000-0000-0000-0000-000000000002",
    eventId: "40000000-0000-0000-0000-000000000001",
    eventTitle: "Conferência de Famílias 2026",
    eventStartsAtUtc: inDays(14),
    eventLocation: "Templo Sede",
    status: EventRegistrationStatus.PendingPayment,
  },
];

export const mockPendingRequests: MembershipRequestDto[] = [
  {
    id: "60000000-0000-0000-0000-000000000001",
    userId: "00000000-0000-0000-0000-000000000099",
    userFullName: "Fernanda Castro",
    userEmail: "fernanda@demo.local",
    status: MembershipRequestStatus.Pending,
    message: "Gostaria de me tornar membro da igreja.",
    createdAtUtc: agoDays(2),
  },
  {
    id: "60000000-0000-0000-0000-000000000002",
    userId: "00000000-0000-0000-0000-000000000098",
    userFullName: "Paulo Henrique",
    userEmail: "paulo@demo.local",
    status: MembershipRequestStatus.Pending,
    message: null,
    createdAtUtc: agoDays(5),
  },
];

export function mockFeed(): FeedDto {
  return {
    sections: [
      {
        key: "news",
        title: "Notícias",
        items: mockNews
          .filter((n) => n.isPublished)
          .map((n) => ({
            type: "news",
            id: n.id,
            title: n.title,
            summary: n.summary,
            imageUrl: n.imageUrl,
            membersOnly: n.membersOnly,
            dateUtc: n.publishedAtUtc,
          })),
      },
      {
        key: "events",
        title: "Eventos",
        items: mockEvents
          .filter((e) => e.isPublished)
          .map((e) => ({
            type: "event",
            id: e.id,
            title: e.title,
            summary: e.location,
            imageUrl: e.imageUrl,
            membersOnly: false,
            dateUtc: e.startsAtUtc,
          })),
      },
    ],
  };
}
