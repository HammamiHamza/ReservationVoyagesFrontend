import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, of, startWith, switchMap, tap } from 'rxjs';

import { extractError } from '../core/error.util';
import { Voyage } from '../core/models';
import { VoyageService } from '../core/voyage.service';

@Component({
  selector: 'app-voyage-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
    <section>
      <div class="page-header">
        <h1>Nos voyages</h1>
        <p class="muted">Trouvez votre prochaine destination et réservez en quelques clics.</p>
      </div>

      <div class="search-bar">
        <label for="search" class="sr-only">Rechercher une destination</label>
        <input
          id="search"
          type="search"
          class="input"
          placeholder="Rechercher une destination (ex. Paris)"
          [formControl]="search"
        />
      </div>

      @if (loading()) {
        <div class="center"><div class="spinner" role="status" aria-label="Chargement"></div></div>
      } @else if (error()) {
        <div class="alert alert-error" role="alert">{{ error() }}</div>
      } @else {
        <div class="grid">
          @for (v of voyages(); track v.id) {
            <article class="card voyage-card">
              <h2>{{ v.destination }}</h2>
              <p class="muted">{{ v.description }}</p>
              <p class="dates">
                📅 {{ v.departureDate | date: 'dd/MM/yyyy' }} → {{ v.returnDate | date: 'dd/MM/yyyy' }}
              </p>
              <div class="card-footer">
                <span class="price">{{ v.price | currency: 'EUR' }}</span>
                @if (v.availableSeats > 0) {
                  <span class="badge badge-ok">{{ v.availableSeats }} place(s)</span>
                } @else {
                  <span class="badge badge-muted">Complet</span>
                }
              </div>
              <a class="btn btn-primary" [routerLink]="['/voyages', v.id]">Voir le détail</a>
            </article>
          } @empty {
            <p class="muted">Aucun voyage ne correspond à votre recherche.</p>
          }
        </div>
      }
    </section>
  `,
})
export class VoyageListComponent {
  private readonly voyageService = inject(VoyageService);

  readonly search = new FormControl('', { nonNullable: true });
  readonly voyages = signal<Voyage[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  constructor() {
    // La recherche se lance 300 ms après la dernière frappe, et annule la requête précédente
    this.search.valueChanges
      .pipe(
        debounceTime(300),
        startWith(this.search.value),
        distinctUntilChanged(),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap((term) =>
          this.voyageService.list(term).pipe(
            catchError((err) => {
              this.error.set(extractError(err));
              return of<Voyage[]>([]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((list) => {
        this.voyages.set(list);
        this.loading.set(false);
      });
  }
}
