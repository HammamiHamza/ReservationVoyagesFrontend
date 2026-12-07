import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { API_URL } from './api.config';
import { AuthResponse, LoginRequest, RegisterRequest, Role } from './models';

export interface SessionUser {
  email: string;
  role: Role;
}

const TOKEN_KEY = 'rv_token';
const USER_KEY = 'rv_user';

/**
 * Gère la session : appels login/register, stockage du token JWT et état de l'utilisateur.
 * Note : le token est gardé dans le localStorage (simple pour une démo).
 * En production, un cookie HttpOnly serait plus sûr contre les attaques XSS.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _user = signal<SessionUser | null>(this.restoreSession());

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly isAdmin = computed(() => this._user()?.role === 'ADMIN');

  get token(): string | null {
    return this.read(TOKEN_KEY);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  logout(redirect = true): void {
    this.remove(TOKEN_KEY);
    this.remove(USER_KEY);
    this._user.set(null);
    if (redirect) {
      void this.router.navigate(['/login']);
    }
  }

  private saveSession(response: AuthResponse): void {
    const user: SessionUser = { email: response.email, role: response.role };
    this.write(TOKEN_KEY, response.token);
    this.write(USER_KEY, JSON.stringify(user));
    this._user.set(user);
  }

  private restoreSession(): SessionUser | null {
    const token = this.read(TOKEN_KEY);
    const raw = this.read(USER_KEY);
    if (!token || !raw || this.isExpired(token)) {
      this.remove(TOKEN_KEY);
      this.remove(USER_KEY);
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<SessionUser>;
      return parsed.email && parsed.role ? { email: parsed.email, role: parsed.role } : null;
    } catch {
      return null;
    }
  }

  /** Lit la date d'expiration (claim "exp") du token pour ignorer un token périmé. */
  private isExpired(token: string): boolean {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const { exp } = JSON.parse(json) as { exp?: number };
      return typeof exp === 'number' && exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  private read(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* stockage indisponible : la session ne survivra pas au rechargement */
    }
  }

  private remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      /* rien à faire */
    }
  }
}
