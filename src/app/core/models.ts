export type Role = 'CLIENT' | 'ADMIN';
export type ReservationStatus = 'CONFIRMED' | 'CANCELLED';

export interface AuthResponse {
  token: string;
  email: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface Voyage {
  id: number;
  destination: string;
  description: string | null;
  departureDate: string; // format yyyy-MM-dd
  returnDate: string;
  price: number;
  availableSeats: number;
}

export interface VoyageRequest {
  destination: string;
  description: string;
  departureDate: string;
  returnDate: string;
  price: number;
  availableSeats: number;
}

export interface Reservation {
  id: number;
  voyageId: number;
  destination: string;
  departureDate: string;
  returnDate: string;
  seats: number;
  totalPrice: number;
  status: ReservationStatus;
  createdAt: string;
  userEmail: string;
}

export interface ReservationRequest {
  voyageId: number;
  seats: number;
}

/** Forme des erreurs renvoyées par le backend (GlobalExceptionHandler). */
export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string>;
  timestamp?: string;
}
