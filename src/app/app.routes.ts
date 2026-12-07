import { Routes } from '@angular/router';

import { adminGuard, authGuard } from './core/auth.guard';

// Chaque page est chargée à la demande (lazy loading) pour un démarrage plus rapide
export const routes: Routes = [
  {
    path: '',
    title: 'Voyages',
    loadComponent: () => import('./pages/voyage-list.component').then((m) => m.VoyageListComponent),
  },
  {
    path: 'voyages/:id',
    title: 'Détail du voyage',
    loadComponent: () => import('./pages/voyage-detail.component').then((m) => m.VoyageDetailComponent),
  },
  {
    path: 'login',
    title: 'Connexion',
    loadComponent: () => import('./pages/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Inscription',
    loadComponent: () => import('./pages/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'mes-reservations',
    title: 'Mes réservations',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/my-reservations.component').then((m) => m.MyReservationsComponent),
  },
  {
    path: 'admin/voyages',
    title: 'Gestion des voyages',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin-voyages.component').then((m) => m.AdminVoyagesComponent),
  },
  {
    path: 'admin/reservations',
    title: 'Toutes les réservations',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin-reservations.component').then((m) => m.AdminReservationsComponent),
  },
  {
    path: '**',
    title: 'Page introuvable',
    loadComponent: () => import('./pages/not-found.component').then((m) => m.NotFoundComponent),
  },
];
