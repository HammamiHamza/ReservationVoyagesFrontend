import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/" class="brand">✈️ ReservationVoyage</a>

        <nav class="nav-links" aria-label="Navigation principale">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            Voyages
          </a>
          @if (auth.isLoggedIn()) {
            <a routerLink="/mes-reservations" routerLinkActive="active">Mes réservations</a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin/voyages" routerLinkActive="active">Gérer les voyages</a>
              <a routerLink="/admin/reservations" routerLinkActive="active">
                Toutes les réservations
              </a>
            }
          }
        </nav>

        <div class="nav-user">
          @if (auth.user(); as user) {
            <span class="muted small">{{ user.email }}</span>
            <button type="button" class="btn btn-outline btn-sm" (click)="auth.logout()">
              Déconnexion
            </button>
          } @else {
            <a routerLink="/login" class="btn btn-outline btn-sm">Connexion</a>
            <a routerLink="/register" class="btn btn-primary btn-sm">Inscription</a>
          }
        </div>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
}
