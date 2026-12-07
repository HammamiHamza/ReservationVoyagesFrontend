# ReservationVoyage — Frontend Angular 17

Interface web de l'application de réservation de voyages (backend : Spring Boot, dossier parent).

## Fonctionnalités
- **Public** : liste des voyages, recherche par destination (avec délai anti-spam), détail d'un voyage
- **Client connecté** : réservation de places (total calculé), historique « Mes réservations », annulation
- **Administrateur** : création / modification / suppression des voyages, vue de toutes les réservations
- **Sécurité** : connexion JWT, intercepteur HTTP (ajoute le token, déconnecte si le token expire), gardes de routes `authGuard` et `adminGuard`

## Technologies
Angular 17 (composants standalone, signals, nouvelle syntaxe `@if` / `@for`), formulaires réactifs typés, RxJS, chargement paresseux des pages (lazy loading), CSS sans framework.

## Lancer le projet
Prérequis : Node.js 18.13+ ou 20.9+ (`node -v`) et le backend démarré sur http://localhost:8080.

```bash
cd frontend
npm install
npm start
```

L'application est disponible sur http://localhost:4200.
Si le backend tourne sur une autre adresse, modifie `src/app/core/api.config.ts`.

## Comptes de démonstration
- **Admin** : l'e-mail et le mot de passe définis dans `app.admin.email` / `app.admin.password` du backend
- **Client** : crée un compte depuis la page « Inscription »

## Structure
```
src/app/
├── core/      services (auth, voyages, réservations), intercepteur, gardes, modèles, utilitaires
├── shared/    barre de navigation
├── pages/     liste, détail, connexion, inscription, mes réservations, 404
│   └── admin/ gestion des voyages, toutes les réservations
├── app.routes.ts   routes + lazy loading + gardes
└── app.config.ts   providers (router, HttpClient, intercepteur, locale française)
```

## Améliorations possibles
Tests unitaires (Jasmine/Karma ou Jest), pagination, upload d'images, paiement en ligne, internationalisation.
