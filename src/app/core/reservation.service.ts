import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from './api.config';
import { Reservation, ReservationRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);

  create(request: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(`${API_URL}/reservations`, request);
  }

  mine(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${API_URL}/reservations/me`);
  }

  cancel(id: number): Observable<Reservation> {
    return this.http.patch<Reservation>(`${API_URL}/reservations/${id}/cancel`, {});
  }

  /** Toutes les réservations (réservé à l'ADMIN). */
  all(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${API_URL}/admin/reservations`);
  }
}
