// Tipos que espelham os DTOs expostos pela API (contrato /api/v1).

export enum MembershipStatus {
  Visitor = 0,
  Pending = 1,
  Active = 2,
  Rejected = 3,
}

export enum MembershipRequestStatus {
  Pending = 0,
  Approved = 1,
  Rejected = 2,
}

export interface AddressDto {
  zipCode: string | null;
  street: string | null;
  number: string | null;
  city: string | null;
  state: string | null;
}

export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  cpf: string | null;
  address: AddressDto;
  membershipStatus: MembershipStatus;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  accessTokenExpiresAtUtc: string;
  refreshToken: string;
  user: UserDto;
  permissions: string[];
}

export interface MembershipRequestDto {
  id: string;
  userId: string;
  userFullName: string;
  userEmail: string;
  status: MembershipRequestStatus;
  message: string | null;
  createdAtUtc: string;
}

export interface NewsDto {
  id: string;
  title: string;
  summary: string | null;
  body: string;
  imageUrl: string | null;
  membersOnly: boolean;
  isPublished: boolean;
  publishedAtUtc: string | null;
  createdAtUtc: string;
}

export interface BibleSchoolRoomDto {
  id: string;
  name: string;
  ageGroup: string | null;
  teacher: string | null;
  schedule: string | null;
  location: string | null;
  displayOrder: number;
}

export enum EventRegistrationStatus {
  PendingPayment = 0,
  Confirmed = 1,
  Cancelled = 2,
  CheckedIn = 3,
}

export interface EventFormFieldDto {
  fieldKey: string;
  label: string;
  required: boolean;
  displayOrder: number;
}

export interface EventListItemDto {
  id: string;
  title: string;
  location: string | null;
  startsAtUtc: string;
  imageUrl: string | null;
  isPaid: boolean;
  price: number | null;
  capacity: number | null;
  registeredCount: number;
  isPublished: boolean;
}

export interface EventDetailDto {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  startsAtUtc: string;
  endsAtUtc: string | null;
  imageUrl: string | null;
  isPaid: boolean;
  price: number | null;
  capacity: number | null;
  registeredCount: number;
  isPublished: boolean;
  organizerId: string;
  formFields: EventFormFieldDto[];
}

export interface EventFieldOptionDto {
  key: string;
  defaultLabel: string;
  type: string;
  options: string[] | null;
}

export interface MyRegistrationDto {
  registrationId: string;
  eventId: string;
  eventTitle: string;
  eventStartsAtUtc: string;
  eventLocation: string | null;
  status: EventRegistrationStatus;
}

export enum PaymentMethod {
  Pix = 0,
  Card = 1,
}

export enum PaymentStatus {
  Pending = 0,
  Paid = 1,
  Failed = 2,
  Expired = 3,
}

export interface PaymentDto {
  paymentId: string;
  registrationId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  pixCopyPaste: string | null;
  expiresAtUtc: string | null;
  paidAtUtc: string | null;
}

export interface CheckInTokenDto {
  token: string;
  expiresAtUtc: string;
}

export interface CheckInResultDto {
  registrationId: string;
  eventTitle: string;
  participantName: string | null;
  alreadyCheckedIn: boolean;
}

export interface RegistrationValueDto {
  fieldKey: string;
  value: string | null;
}

export interface EventRegistrationDto {
  registrationId: string;
  userId: string;
  status: EventRegistrationStatus;
  createdAtUtc: string;
  values: RegistrationValueDto[];
}

export interface MinistryDto {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  leaders: string | null;
  viceLeaders: string | null;
  memberCount: number;
  isSubscribed: boolean;
}

export interface FeedItemDto {
  type: string;
  id: string;
  title: string;
  summary: string | null;
  imageUrl: string | null;
  membersOnly: boolean;
  dateUtc: string | null;
}

export interface FeedSectionDto {
  key: string;
  title: string;
  items: FeedItemDto[];
}

export interface FeedDto {
  sections: FeedSectionDto[];
}

/** Erro padronizado retornado pela API (ver ExceptionHandlingMiddleware do backend). */
export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(status: number, message: string, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}
