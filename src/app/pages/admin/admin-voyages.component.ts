import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import { extractError } from '../../core/error.util';
import { Voyage, VoyageRequest } from '../../core/models';
import { VoyageService } from '../../core/voyage.service';

function datesOrder(group: AbstractControl): ValidationErrors | null {
  const departure = group.get('departureDate')?.value as string;
  const back = group.get('returnDate')?.value as string;
  return departure && back && back <= departure ? { datesOrder: true } : null;
}

@Component({
  selector: 'app-admin-voyages',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, CurrencyPipe],
  template: `
    <section>
      <div class="page-header">
        <h1>Gestion des voyages</h1>
        <p class="muted">Créez, modifiez ou supprimez les voyages proposés aux clients.</p>
      </div>

      <form class="card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h2>{{ editingId() === null ? 'Nouveau voyage' : 'Modifier le voyage #' + editingId() }}</h2>

        <div class="form-row">
          <div class="form-group">
            <label for="destination">Destination</label>
            <input id="destination" type="text" class="input" formControlName="destination" />
            @if (form.controls.destination.invalid && form.controls.destination.touched) {
              <p class="field-error">La destination est obligatoire (150 caractères maximum).</p>
            }
          </div>
          <div class="form-group">
            <label for="price">Prix par personne (€)</label>
            <input id="price" type="number" step="0.01" min="0" class="input" formControlName="price" />
            @if (form.controls.price.invalid && form.controls.price.touched) {
              <p class="field-error">Le prix doit être supérieur à 0.</p>
            }
          </div>
          <div class="form-group">
            <label for="availableSeats">Places disponibles</label>
            <input id="availableSeats" type="number" min="1" class="input" formControlName="availableSeats" />
            @if (form.controls.availableSeats.invalid && form.controls.availableSeats.touched) {
              <p class="field-error">Il faut au moins 1 place.</p>
            }
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="departureDate">Date de départ</label>
            <input id="departureDate" type="date" class="input" formControlName="departureDate" />
            @if (form.controls.departureDate.invalid && form.controls.departureDate.touched) {
              <p class="field-error">La date de départ est obligatoire.</p>
            }
          </div>
          <div class="form-group">
            <label for="returnDate">Date de retour</label>
            <input id="returnDate" type="date" class="input" formControlName="returnDate" />
            @if (form.controls.returnDate.invalid && form.controls.returnDate.touched) {
              <p class="field-error">La date de retour est obligatoire.</p>
            }
          </div>
        </div>
        @if (form.hasError('datesOrder') && form.controls.returnDate.touched) {
          <p class="field-error">La date de retour doit être après la date de départ.</p>
        }

        <div class="form-group">
          <label for="description">Description</label>
          <textarea id="description" rows="3" class="input" formControlName="description"></textarea>
        </div>

        @if (error()) {
          <div class="alert alert-error" role="alert">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert alert-success" role="status">{{ success() }}</div>
        }

        <div class="actions">
          <button class="btn btn-primary" type="submit" [disabled]="saving()">
            {{ saving() ? 'Enregistrement…' : editingId() === null ? 'Créer le voyage' : 'Enregistrer' }}
          </button>
          @if (editingId() !== null) {
            <button class="btn btn-outline" type="button" (click)="resetForm()">Annuler la modification</button>
          }
        </div>
      </form>

      <h2 class="section-title">Voyages existants</h2>

      @if (loading()) {
        <div class="center"><div class="spinner" role="status" aria-label="Chargement"></div></div>
      } @else if (voyages().length === 0) {
        <p class="muted">Aucun voyage pour le moment.</p>
      } @else {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Destination</th>
                <th>Dates</th>
                <th>Prix</th>
                <th>Places</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (v of voyages(); track v.id) {
                <tr>
                  <td>{{ v.destination }}</td>
                  <td>{{ v.departureDate | date: 'dd/MM/yyyy' }} → {{ v.returnDate | date: 'dd/MM/yyyy' }}</td>
                  <td>{{ v.price | currency: 'EUR' }}</td>
                  <td>{{ v.availableSeats }}</td>
                  <td class="actions">
                    <button type="button" class="btn btn-outline btn-sm" (click)="edit(v)">Modifier</button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="remove(v)">Supprimer</button>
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
export class AdminVoyagesComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(VoyageService);

  readonly voyages = signal<Voyage[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly editingId = signal<number | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      destination: ['', [Validators.required, Validators.maxLength(150)]],
      description: ['', [Validators.maxLength(2000)]],
      departureDate: ['', [Validators.required]],
      returnDate: ['', [Validators.required]],
      price: [0, [Validators.required, Validators.min(0.01)]],
      availableSeats: [1, [Validators.required, Validators.min(1)]],
    },
    { validators: datesOrder },
  );

  constructor() {
    this.load();
  }

  edit(v: Voyage): void {
    this.editingId.set(v.id);
    this.error.set('');
    this.success.set('');
    this.form.setValue({
      destination: v.destination,
      description: v.description ?? '',
      departureDate: v.departureDate,
      returnDate: v.returnDate,
      price: v.price,
      availableSeats: v.availableSeats,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form.reset();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload: VoyageRequest = this.form.getRawValue();
    const id = this.editingId();
    const request$ = id === null ? this.service.create(payload) : this.service.update(id, payload);

    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    request$.subscribe({
      next: () => {
        this.success.set(id === null ? 'Voyage créé avec succès.' : 'Voyage modifié avec succès.');
        this.saving.set(false);
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.error.set(extractError(err));
        this.saving.set(false);
      },
    });
  }

  remove(v: Voyage): void {
    if (!window.confirm(`Supprimer le voyage « ${v.destination} » ?`)) {
      return;
    }
    this.error.set('');
    this.success.set('');
    this.service.delete(v.id).subscribe({
      next: () => {
        this.success.set('Voyage supprimé.');
        this.load();
      },
      error: (err) => this.error.set(extractError(err)),
    });
  }

  private load(): void {
    this.service.list().subscribe({
      next: (list) => {
        this.voyages.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractError(err));
        this.loading.set(false);
      },
    });
  }
}
