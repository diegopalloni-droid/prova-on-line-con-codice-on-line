import { UserRole } from './types';

export const USERS = [
  { email: 'magazzino@cgs-sementi.it', username: 'magazzino', password: 'Magazzino', role: UserRole.Warehouse },
  { email: 'forzavendita1@cgs-sementi.it', username: 'forzavendita1', password: 'Forza Vendita', role: UserRole.Sales },
  { email: 'forzavendita2@cgs-sementi.it', username: 'forzavendita2', password: 'Forza Vendita', role: UserRole.Sales },
  { email: 'responsabile@cgs-sementi.it', username: 'responsabile', password: 'Responsabile', role: UserRole.Manager },
];
