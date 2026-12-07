import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { todayIso } from '../core/date.util';
import { extractError } from '../core/error.util';
import { statusLabel } from '../core/labels.util';
import { Reservation } from '../core/models';
import { ReservationService } from '../core/reservation.service';

@Component({
  selector: 'app-my-reservations',
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyPipe],
  template: `
    <section>
      <div class="page-header">
        <h1>Mes réservations</h1>
        <p class="muted">Retrouvez et gérez vos voyages réservés.</p>
      </div>

      @if (error()) {
        <div class="alert alert-error" role="alert">{{ error() }}</div>
      }

      @if (loading()) {
        <div class="center"><div class="spinner" role="status" aria-label="Chargement"></div></div>
      } @else if (reservations().length === 0) {
        <div class="card center-text">
          <p>Vous n'avez encore aucune réservation.</p>
          <a routerLink="/" class="btn btn-primary">Découvrir les voyages</a>
        </div>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Voyage</th>
                <th>Dates</th>
                <th>Places</th>
                <th>Total</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (r of reservations(); track r.id) {
                <tr>
                  <td><a [routerLink]="['/voyages', r.voyageId]">{{ r.destination }}</a></td>
                  <td>{{ r.departureDate | date: 'dd/MM/yyyy' }} → {{ r.returnDate | date: 'dd/MM/yyyy' }}</td>
                  <td>{{ r.seats }}</td>
                  <td>{{ r.totalPrice | currency: 'EUR' }}</td>
                  <td>
                    <span [class]="r.status === 'CONFIRMED' ? 'badge badge-ok' : 'badge badge-muted'">
                      {{ statusLabel(r.status) }}
                    </span>
                  </td>
                  <td>
                    @if (canCancel(r)) {
                      <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        [disabled]="busyId() === r.id"
                        (click)="cancel(r)"
                      >
                        Annuler
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class MyReservationsComponent {
  private readonly service = inject(ReservationService);

  readonly statusLabel = statusLabel;
  readonly reservations = signal<Reservation[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly busyId = signal<number | null>(null);

  constructor() {
    this.service.mine().subscribe({
      next: (list) => {
        this.reservations.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractError(err));
        this.loading.set(false);
      },
    });
  }

  canCancel(r: Reservation): boolean {
    return r.status === 'CONFIRMED' && r.departureDate >= todayIso();
  }

  cancel(r: Reservation): void {
    if (!window.confirm(`Annuler votre réservation pour ${r.destination} ?`)) {
      return;
    }
    this.busyId.set(r.id);
    this.error.set('');
    this.service.cancel(r.id).subscribe({
      next: (updated) => {
        this.reservations.update((list) => list.map((x) => (x.id === updated.id ? updated : x)));
        this.busyId.set(null);
      },
      error: (err) => {
        this.error.set(extractError(err));
        this.busyId.set(null);
      },
    });
  }
}
