import { ReservationStatus } from './models';

export function statusLabel(status: ReservationStatus): string {
  return status === 'CONFIRMED' ? 'Confirmée' : 'Annulée';
}
