import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../core/auth.service';
import { extractError } from '../core/error.util';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card auth-card">
      <h1>Créer un compte</h1>

      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="form-group">
          <label for="fullName">Nom complet</label>
          <input id="fullName" type="text" class="input" formControlName="fullName" autocomplete="name" />
          @if (form.controls.fullName.invalid && form.controls.fullName.touched) {
            <p class="field-error">Le nom est obligatoire.</p>
          }
        </div>

        <div class="form-group">
          <label for="email">E-mail</label>
          <input id="email" type="email" class="input" formControlName="email" autocomplete="email" />
          @if (form.controls.email.invalid && form.controls.email.touched) {
            <p class="field-error">Entrez une adresse e-mail valide.</p>
          }
        </div>

        <div class="form-group">
          <label for="password">Mot de passe (8 caractères minimum)</label>
          <input
            id="password"
            type="password"
            class="input"
            formControlName="password"
            autocomplete="new-password"
          />
          @if (form.controls.password.invalid && form.controls.password.touched) {
            <p class="field-error">Le mot de passe doit contenir au moins 8 caractères.</p>
          }
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirmer le mot de passe</label>
          <input
            id="confirmPassword"
            type="password"
            class="input"
            formControlName="confirmPassword"
            autocomplete="new-password"
          />
          @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) {
            <p class="field-error">Les mots de passe ne correspondent pas.</p>
          }
        </div>

        @if (error()) {
          <div class="alert alert-error" role="alert">{{ error() }}</div>
        }

        <button class="btn btn-primary btn-block" type="submit" [disabled]="loading()">
          {{ loading() ? 'Création…' : 'Créer mon compte' }}
        </button>
      </form>

      <p class="muted center-text">
        Déjà inscrit ? <a routerLink="/login">Se connecter</a>
      </p>
    </section>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatch },
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');

    const { fullName, email, password } = this.form.getRawValue();
    this.auth.register({ fullName, email, password }).subscribe({
      next: () => void this.router.navigateByUrl('/'),
      error: (err) => {
        this.error.set(extractError(err));
        this.loading.set(false);
      },
    });
  }
}
