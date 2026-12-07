import { HttpErrorResponse } from '@angular/common/http';

import { ApiError } from './models';

/** Transforme une erreur HTTP en message lisible pour l'utilisateur. */
export function extractError(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'Une erreur inattendue est survenue.';
  }
  if (err.status === 0) {
    return 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.';
  }

  const body: unknown = err.error;
  if (typeof body === 'object' && body !== null) {
    const api = body as Partial<ApiError>;
    if (api.errors && Object.keys(api.errors).length > 0) {
      return Object.values(api.errors).join(' · ');
    }
    if (api.message) {
      return api.message;
    }
  }

  switch (err.status) {
    case 401:
      return 'Authentification requise ou session expirée.';
    case 403:
      return "Vous n'avez pas le droit d'effectuer cette action.";
    case 404:
      return 'Ressource introuvable.';
    default:
      return `Erreur ${err.status}. Veuillez réessayer.`;
  }
}
