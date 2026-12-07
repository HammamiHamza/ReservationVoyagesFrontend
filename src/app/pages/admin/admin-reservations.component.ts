import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';

import { todayIso } from '../../core/date.util';
import { extractError } from '../../core/error.util';
import { statusLabel } from '../../core/labels.util';
import { Reservation, ReservationStatus } from '../../core/models';
import { ReservationService } from '../../core/reservation.service';

type StatusFilter = 'ALL' | ReservationStatus;

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  template: `
    <section>
      <div class="page-header">
        <h1>Toutes les réservations</h1>
        <p class="muted">Vue d'ensemble des réservations de tous les clients.</p>
      </div>

      <div class="search-bar">
        <label for="status" class="sr-only">Filtrer par statut</label>
        <select id="status" class="input" (change)="onFilter($event)">
          <option value="ALL">Tous les statuts</option>
          <option value="CONFIRMED">Confirmées</option>
          <option value="CANCELLED">Annulées</option>
        </select>
      </div>

      @if (error()) {
        <div class="alert alert-error" role="alert">{{ error() }}</div>
      }

      @if (loading()) {
        <div class="center"><div class="spinner" role="status" aria-label="Chargement"></div></div>
      } @else if (filtered().length === 0) {
        <p class="muted">Aucune réservation à afficher.</p>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Voyage</th>
                <th>Départ</th>
                <th>Places</th>
                <th>Total</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (r of filtered(); track r.id) {
                <tr>
                  <td>{{ r.id }}</td>
                  <td>{{ r.userEmail }}</td>
                  <td>{{ r.destination }}</td>
                  <td>{{ r.departureDate | date: 'dd/MM/yyyy' }}</td>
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
export class AdminReservationsComponent {
  private readonly service = inject(ReservationService);

  readonly statusLabel = statusLabel;
  readonly reservations = signal<Reservation[]>([]);
  readonly filter = signal<StatusFilter>('ALL');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly busyId = signal<number | null>(null);

  readonly filtered = computed(() => {
    const status = this.filter();
    return status === 'ALL' ? this.reservations() : this.reservations().filter((r) => r.status === status);
  });

  constructor() {
    this.service.all().subscribe({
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

  onFilter(event: Event): void {
    this.filter.set((event.target as HTMLSelectElement).value as StatusFilter);
  }

  canCancel(r: Reservation): boolean {
    return r.status === 'CONFIRMED' && r.departureDate >= todayIso();
  }

  cancel(r: Reservation): void {
    if (!window.confirm(`Annuler la réservation #${r.id} de ${r.userEmail} ?`)) {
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
