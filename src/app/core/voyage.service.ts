import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from './api.config';
import { Voyage, VoyageRequest } from './models';

@Injectable({ providedIn: 'root' })
export class VoyageService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/voyages`;

  list(destination = ''): Observable<Voyage[]> {
    let params = new HttpParams();
    if (destination.trim()) {
      params = params.set('destination', destination.trim());
    }
    return this.http.get<Voyage[]>(this.url, { params });
  }

  get(id: number): Observable<Voyage> {
    return this.http.get<Voyage>(`${this.url}/${id}`);
  }

  create(request: VoyageRequest): Observable<Voyage> {
    return this.http.post<Voyage>(this.url, request);
  }

  update(id: number, request: VoyageRequest): Observable<Voyage> {
    return this.http.put<Voyage>(`${this.url}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
