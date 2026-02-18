export type OrderStatus = "RECEBIDO" | "PREPARANDO" | "EM_ROTA" | "ENTREGUE" | "ATRASADO";
export type SlaType = "PADRAO" | "EXPRESSA" | "NEXT_DAY" | "SAME_DAY";

export const sampleVehicles = [
  { id: "veh-abc1234", plate: "ABC-1234", model: "Constellation 24.280" },
  { id: "veh-def5678", plate: "DEF-5678", model: "Axor 1933" },
  { id: "veh-ghi9012", plate: "GHI-9012", model: "FH 540" },
];

export const sampleOrders = [
  {
    id: "ord-001",
    externalId: "ORD-001",
    status: "EM_ROTA" as OrderStatus,
    emissionDate: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    slaType: "PADRAO" as SlaType,
    vehicleId: sampleVehicles[0].id,
    recipient: "Empresa ABC",
  },
  {
    id: "ord-002",
    externalId: "ORD-002",
    status: "PREPARANDO" as OrderStatus,
    emissionDate: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    slaType: "EXPRESSA" as SlaType,
    vehicleId: sampleVehicles[1].id,
    recipient: "Loja XYZ",
  },
  {
    id: "ord-003",
    externalId: "ORD-003",
    status: "ATRASADO" as OrderStatus,
    emissionDate: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    slaType: "SAME_DAY" as SlaType,
    vehicleId: sampleVehicles[2].id,
    recipient: "Restaurante Gourmet",
  },
  {
    id: "ord-004",
    externalId: "ORD-004",
    status: "ENTREGUE" as OrderStatus,
    emissionDate: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    slaType: "NEXT_DAY" as SlaType,
    vehicleId: sampleVehicles[0].id,
    recipient: "Supermercado Central",
  },
  {
    id: "ord-005",
    externalId: "ORD-005",
    status: "ATRASADO" as OrderStatus,
    emissionDate: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
    slaType: "PADRAO" as SlaType,
    vehicleId: sampleVehicles[1].id,
    recipient: "Cliente Sul",
  },
];

export const sampleProducts = [
  { id: "prod-diesel", name: "Oleo Diesel S10", sku: "COMB-S10", unit: "L" },
  { id: "prod-pneu", name: "Pneu 295/80 R22.5", sku: "PNEU-295", unit: "UN" },
];

export const sampleInvoices = [
  {
    id: "nfe-0001",
    accessKey: "NFE-0001",
    supplierName: "Fornecedor Logistico Alpha",
    issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    totalValue: 12_500.5,
  },
  {
    id: "nfe-0002",
    accessKey: "NFE-0002",
    supplierName: "Fornecedor Logistico Alpha",
    issueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalValue: 8_400.75,
  },
];

export const samplePayables = [
  {
    id: "pay-0001",
    description: "Duplicata NFE-0001 Parcela 1/2",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    nominalValue: 6_250.25,
    interestRate: 0.02,
    paidAt: null as string | null,
    status: "PENDENTE",
  },
  {
    id: "pay-0002",
    description: "Duplicata NFE-0001 Parcela 2/2",
    dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString(),
    nominalValue: 6_250.25,
    interestRate: 0.02,
    paidAt: null as string | null,
    status: "PENDENTE",
  },
  {
    id: "pay-0003",
    description: "Duplicata NFE-0002 Unica",
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    nominalValue: 8_400.75,
    interestRate: 0.03,
    paidAt: null as string | null,
    status: "PENDENTE",
  },
];
