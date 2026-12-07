import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { todayIso } from '../core/date.util';
import { extractError } from '../core/error.util';
import { Reservation, Voyage } from '../core/models';
import { ReservationService } from '../core/reservation.service';
import { VoyageService } from '../core/voyage.service';

@Component({
  selector: 'app-voyage-detail',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, CurrencyPipe],
  template: `
    <a routerLink="/" class="back">← Retour aux voyages</a>

    @if (voyage(); as v) {
      <div class="detail">
        <article class="card">
          <h1>{{ v.destination }}</h1>
          <p>{{ v.description }}</p>
          <ul class="facts">
            <li><strong>Départ :</strong> {{ v.departureDate | date: 'dd/MM/yyyy' }}</li>
            <li><strong>Retour :</strong> {{ v.returnDate | date: 'dd/MM/yyyy' }}</li>
            <li><strong>Prix par personne :</strong> {{ v.price | currency: 'EUR' }}</li>
            <li><strong>Places disponibles :</strong> {{ v.availableSeats }}</li>
          </ul>
        </article>

        <aside class="card">
          <h2>Réserver</h2>

          @if (isPast(v)) {
            <div class="alert alert-error">Ce voyage est déjà parti.</div>
          } @else if (v.availableSeats === 0) {
            <div class="alert alert-error">Ce voyage est complet.</div>
          } @else if (!auth.isLoggedIn()) {
            <p>Connectez-vous pour réserver ce voyage.</p>
            <a
              class="btn btn-primary"
              routerLink="/login"
              [queryParams]="{ returnUrl: '/voyages/' + v.id }"
            >
              Se connecter
            </a>
          } @else {
            <form [formGroup]="form" (ngSubmit)="reserve()" novalidate>
              <div class="form-group">
                <label for="seats">Nombre de places</label>
                <input id="seats" type="number" class="input" min="1" max="10" formControlName="seats" />
                @if (form.controls.seats.invalid && form.controls.seats.touched) {
                  <p class="field-error">Entrez un nombre de places entre 1 et 10.</p>
                }
              </div>

              <p class="total">
                Total : <strong>{{ total() | currency: 'EUR' }}</strong>
              </p>

              @if (actionError()) {
                <div class="alert alert-error" role="alert">{{ actionError() }}</div>
              }
              @if (success(); as r) {
                <div class="alert alert-success" role="status">
                  Réservation confirmée : {{ r.seats }} place(s) pour {{ r.destination }}.
                  <a routerLink="/mes-reservations">Voir mes réservations</a>
                </div>
              }

              <button class="btn btn-primary" type="submit" [disabled]="submitting()">
                {{ submitting() ? 'Réservation en cours…' : 'Confirmer la réservation' }}
              </button>
            </form>
          }
        </aside>
      </div>
    } @else if (error()) {
      <div class="alert alert-error" role="alert">{{ error() }}</div>
    } @else {
      <div class="center"><div class="spinner" role="status" aria-label="Chargement"></div></div>
    }
  `,
})
export class VoyageDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly voyageService = inject(VoyageService);
  private readonly reservationService = inject(ReservationService);
  readonly auth = inject(AuthService);

  readonly voyage = signal<Voyage | null>(null);
  readonly error = signal('');
  readonly actionError = signal('');
  readonly submitting = signal(false);
  readonly success = signal<Reservation | null>(null);

  readonly form = new FormGroup({
    seats: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(10)],
    }),
  });

  private readonly seatsValue = toSignal(this.form.controls.seats.valueChanges, {
    initialValue: this.form.controls.seats.value,
  });

  readonly total = computed(() => {
    const v = this.voyage();
    const seats = Number(this.seatsValue());
    return v && seats > 0 ? v.price * seats : 0;
  });

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.error.set('Voyage introuvable.');
      return;
    }
    this.loadVoyage(id);
  }

  isPast(v: Voyage): boolean {
    return v.departureDate < todayIso();
  }

  reserve(): void {
    const v = this.voyage();
    if (!v || this.submitting()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.actionError.set('');
    this.success.set(null);

    this.reservationService
      .create({ voyageId: v.id, seats: this.form.controls.seats.value })
      .subscribe({
        next: (reservation) => {
          this.success.set(reservation);
          this.submitting.set(false);
          this.loadVoyage(v.id); // met à jour le nombre de places restantes
        },
        error: (err) => {
          this.actionError.set(extractError(err));
          this.submitting.set(false);
        },
      });
  }

  private loadVoyage(id: number): void {
    this.voyageService.get(id).subscribe({
      next: (v) => this.voyage.set(v),
      error: (err) => this.error.set(extractError(err)),
    });
  }
}
