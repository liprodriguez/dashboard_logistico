 export type SlaType = "PADRAO" | "EXPRESSA" | "NEXT_DAY" | "SAME_DAY";
 export type OrderStatus = "RECEBIDO" | "PREPARANDO" | "EM_ROTA" | "ENTREGUE" | "ATRASADO";
 
 export interface Order {
  id: string;
  externalId?: string;
  accessKey?: string;
  freightValue: number;
  weightKg: number;
  recipient: string;
  emissionDate: string;
  slaType: SlaType;
  status: OrderStatus;
  driverId?: string;
  vehicleId?: string;
  payoutValue: number;
  createdAt: string;
  updatedAt: string;
 }
 
 export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  capacityKg: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
 }
 
 export interface Driver {
  id: string;
  name: string;
  active: boolean;
  performance: number;
  createdAt: string;
  updatedAt: string;
 }
 
 export interface FuelLog {
  id: string;
  vehicleId: string;
  liters: number;
  paidValue: number;
  odometerKm: number;
  kmPerLiter: number;
  createdAt: string;
 }
 
 export interface Settings {
  id: string;
  darkModeDefault: boolean;
  createdAt: string;
 }
