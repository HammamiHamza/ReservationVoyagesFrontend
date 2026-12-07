import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NavbarComponent } from './shared/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar />
    <main class="container main">
      <router-outlet />
    </main>
    <footer class="footer">
      <div class="container muted small">
        ReservationVoyage · projet de démonstration Angular 17 + Spring Boot
      </div>
    </footer>
  `,
})
export class AppComponent {}
