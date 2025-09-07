
export type ExcelRow = Record<string, any>;

// I tipi specifici sono ora alias di ExcelRow per chiarezza nel codice
export type StockItem = ExcelRow;
export type OrderItem = ExcelRow;

// Rimuoviamo ComparisonResult perchè la struttura del file di output è dinamica
// e viene costruita al momento dell'esportazione.

export enum UserRole {
  Warehouse = 'magazzino',
  Sales = 'forza vendita',
  Manager = 'responsabile'
}
