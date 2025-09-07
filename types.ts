export type ExcelRow = Record<string, any>;

export type StockItem = ExcelRow;
export type OrderItem = ExcelRow;

export interface OrderFile {
  username: string;
  fileName: string;
  data: OrderItem[];
}

export enum UserRole {
  Warehouse = 'magazzino',
  Sales = 'forza vendita',
  Manager = 'responsabile'
}

export interface User {
  username: string;
  role: UserRole;
}

export interface FileInfo {
  name: string;
  size: number;
  uploadDate: string; // ISO string
}