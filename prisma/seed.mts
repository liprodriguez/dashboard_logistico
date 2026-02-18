import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL nao definido no ambiente");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.statusLog.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.fuelLog.deleteMany();
  await prisma.payable.deleteMany();
  await prisma.order.deleteMany();
  await prisma.nfeItem.deleteMany();
  await prisma.supplierProduct.deleteMany();
  await prisma.nfeInvoice.deleteMany();
  await prisma.product.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.driver.deleteMany();

  const supplier = await prisma.supplier.create({
    data: {
      name: "Fornecedor Logistico Alpha",
      cnpj: "00000000000100",
      ie: "123456789",
    },
  });

  const diesel = await prisma.product.create({
    data: {
      name: "Oleo Diesel S10",
      sku: "COMB-S10",
      unit: "L",
    },
  });

  const pneu = await prisma.product.create({
    data: {
      name: "Pneu 295/80 R22.5",
      sku: "PNEU-295",
      unit: "UN",
    },
  });

  const now = new Date();

  const invoice1 = await prisma.nfeInvoice.create({
    data: {
      accessKey: "NFE-0001",
      supplierId: supplier.id,
      issueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      totalValue: 12_500.5,
    },
  });

  const invoice2 = await prisma.nfeInvoice.create({
    data: {
      accessKey: "NFE-0002",
      supplierId: supplier.id,
      issueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      totalValue: 8_400.75,
    },
  });

  const item1 = await prisma.nfeItem.create({
    data: {
      invoiceId: invoice1.id,
      supplierCode: "COMB-S10",
      description: "Oleo Diesel S10 a granel",
      quantity: 2_500,
      unitValue: 5,
      totalValue: 12_500,
      productId: diesel.id,
    },
  });

  const item2 = await prisma.nfeItem.create({
    data: {
      invoiceId: invoice2.id,
      supplierCode: "PNEU-295",
      description: "Pneu carga pesada 295/80 R22.5",
      quantity: 16,
      unitValue: 525.05,
      totalValue: 8_400.8,
      productId: pneu.id,
    },
  });

  await prisma.supplierProduct.create({
    data: {
      supplierId: supplier.id,
      productId: diesel.id,
      supplierCode: item1.supplierCode,
      supplierDescription: item1.description,
    },
  });

  await prisma.supplierProduct.create({
    data: {
      supplierId: supplier.id,
      productId: pneu.id,
      supplierCode: item2.supplierCode,
      supplierDescription: item2.description,
    },
  });

  await prisma.stockMovement.create({
    data: {
      productId: diesel.id,
      invoiceItemId: item1.id,
      quantity: item1.quantity,
      direction: "IN",
    },
  });

  await prisma.stockMovement.create({
    data: {
      productId: pneu.id,
      invoiceItemId: item2.id,
      quantity: item2.quantity,
      direction: "IN",
    },
  });

  await prisma.payable.createMany({
    data: [
      {
        invoiceId: invoice1.id,
        description: "Duplicata NFE-0001 Parcela 1/2",
        dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        nominalValue: 6_250.25,
        interestRate: 0.02,
      },
      {
        invoiceId: invoice1.id,
        description: "Duplicata NFE-0001 Parcela 2/2",
        dueDate: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
        nominalValue: 6_250.25,
        interestRate: 0.02,
      },
      {
        invoiceId: invoice2.id,
        description: "Duplicata NFE-0002 Unica",
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        nominalValue: 8_400.75,
        interestRate: 0.03,
      },
    ],
  });

  const vehicle1 = await prisma.vehicle.create({
    data: {
      plate: "ABC-1234",
      model: "Constellation 24.280",
      brand: "VW",
      year: 2020,
      renavam: "12345678900",
      capacityKg: 14_000,
      initialOdometer: 100_000.5,
      active: true,
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      plate: "DEF-5678",
      model: "Axor 1933",
      brand: "Mercedes-Benz",
      year: 2019,
      renavam: "98765432100",
      capacityKg: 16_000,
      initialOdometer: 220_000.2,
      active: true,
    },
  });

  const vehicle3 = await prisma.vehicle.create({
    data: {
      plate: "GHI-9012",
      model: "FH 540",
      brand: "Volvo",
      year: 2021,
      renavam: "55555555555",
      capacityKg: 25_000,
      initialOdometer: 80_000,
      active: true,
    },
  });

  const driver1 = await prisma.driver.create({
    data: {
      name: "Joao Silva",
      cpf: "00000000191",
      cnhNumber: "CNH123456",
      cnhExpiresAt: new Date(now.getFullYear() + 2, 0, 1),
      active: true,
      performance: 4.5,
    },
  });

  const driver2 = await prisma.driver.create({
    data: {
      name: "Maria Souza",
      cpf: "00000000272",
      cnhNumber: "CNH654321",
      cnhExpiresAt: new Date(now.getFullYear() + 1, 6, 1),
      active: true,
      performance: 4.8,
    },
  });

  const driver3 = await prisma.driver.create({
    data: {
      name: "Carlos Lima",
      cpf: "00000000353",
      cnhNumber: "CNH987654",
      cnhExpiresAt: new Date(now.getFullYear() + 3, 3, 1),
      active: true,
      performance: 4.2,
    },
  });

  const order1 = await prisma.order.create({
    data: {
      externalId: "ORD-001",
      accessKey: "ORD-001-KEY",
      freightValue: 125.5,
      weightKg: 250.3,
      recipient: "Empresa ABC",
      emissionDate: new Date(now.getTime() - 10 * 60 * 60 * 1000),
      slaType: "PADRAO",
      status: "EM_ROTA",
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      payoutValue: 80.25,
    },
  });

  const order2 = await prisma.order.create({
    data: {
      externalId: "ORD-002",
      accessKey: "ORD-002-KEY",
      freightValue: 89.9,
      weightKg: 180.7,
      recipient: "Loja XYZ",
      emissionDate: new Date(now.getTime() - 6 * 60 * 60 * 1000),
      slaType: "EXPRESSA",
      status: "PREPARANDO",
      driverId: driver2.id,
      vehicleId: vehicle2.id,
      payoutValue: 60.1,
    },
  });

  const order3 = await prisma.order.create({
    data: {
      externalId: "ORD-003",
      accessKey: "ORD-003-KEY",
      freightValue: 67.3,
      weightKg: 90.2,
      recipient: "Restaurante Gourmet",
      emissionDate: new Date(now.getTime() - 20 * 60 * 60 * 1000),
      slaType: "SAME_DAY",
      status: "ATRASADO",
      driverId: driver3.id,
      vehicleId: vehicle3.id,
      payoutValue: 45.2,
    },
  });

  const order4 = await prisma.order.create({
    data: {
      externalId: "ORD-004",
      accessKey: "ORD-004-KEY",
      freightValue: 203.75,
      weightKg: 320.4,
      recipient: "Supermercado Central",
      emissionDate: new Date(now.getTime() - 30 * 60 * 60 * 1000),
      slaType: "NEXT_DAY",
      status: "ENTREGUE",
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      payoutValue: 120.33,
    },
  });

  const order5 = await prisma.order.create({
    data: {
      externalId: "ORD-005",
      accessKey: "ORD-005-KEY",
      freightValue: 145.9,
      weightKg: 210.1,
      recipient: "Cliente Sul",
      emissionDate: new Date(now.getTime() - 28 * 60 * 60 * 1000),
      slaType: "PADRAO",
      status: "ATRASADO",
      driverId: driver2.id,
      vehicleId: vehicle2.id,
      payoutValue: 90.5,
    },
  });

  await prisma.statusLog.createMany({
    data: [
      {
        entityType: "ORDER",
        entityId: order1.id,
        from: "RECEBIDO",
        to: "PREPARANDO",
        createdAt: new Date(now.getTime() - 9 * 60 * 60 * 1000),
        orderId: order1.id,
      },
      {
        entityType: "ORDER",
        entityId: order1.id,
        from: "PREPARANDO",
        to: "EM_ROTA",
        createdAt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
        orderId: order1.id,
      },
      {
        entityType: "ORDER",
        entityId: order3.id,
        from: "EM_ROTA",
        to: "ATRASADO",
        createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        orderId: order3.id,
        reason: "Parada nao planejada no posto",
      },
      {
        entityType: "ORDER",
        entityId: order5.id,
        from: "EM_ROTA",
        to: "ATRASADO",
        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        orderId: order5.id,
        reason: "Gargalo em centro de distribuicao",
      },
    ],
  });

  await prisma.fuelLog.createMany({
    data: [
      {
        vehicleId: vehicle1.id,
        driverId: driver1.id,
        date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        liters: 120.5,
        unitPrice: 5.25,
        totalValue: 632.63,
        odometerKm: 100_800,
        kmPerLiter: 6.7,
        costPerKm: 0.93,
      },
      {
        vehicleId: vehicle2.id,
        driverId: driver2.id,
        date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        liters: 95.2,
        unitPrice: 5.3,
        totalValue: 504.56,
        odometerKm: 220_900,
        kmPerLiter: 7.1,
        costPerKm: 0.88,
      },
      {
        vehicleId: vehicle3.id,
        driverId: driver3.id,
        date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        liters: 140.3,
        unitPrice: 5.4,
        totalValue: 758,
        odometerKm: 80_850,
        kmPerLiter: 6.4,
        costPerKm: 0.96,
      },
    ],
  });

  console.log("Seed concluido com sucesso.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

