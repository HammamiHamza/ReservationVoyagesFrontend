import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="card center-text">
      <h1>Page introuvable</h1>
      <p class="muted">La page que vous cherchez n'existe pas ou a été déplacée.</p>
      <a routerLink="/" class="btn btn-primary">Retour à l'accueil</a>
    </section>
  `,
})
export class NotFoundComponent {}
