 import { prisma } from "@/lib/prisma";
 import { NextResponse } from "next/server";
 
 const localFuelLogs: {
   id: string;
   vehicleId: string;
   driverId?: string | null;
   date: Date;
   liters: number;
   unitPrice: number;
   totalValue: number;
   odometerKm: number;
   kmPerLiter: number;
   costPerKm: number;
   createdAt: string;
 }[] = [];
 
 export async function GET() {
   try {
     const logs = await prisma.fuelLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
     return NextResponse.json(logs);
   } catch {
     return NextResponse.json(localFuelLogs.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 100));
   }
 }
 
 export async function POST(req: Request) {
  const body = await req.json();
  const vehicleId = String(body.vehicleId);
  const liters = Number(body.liters);
  const odometerKm = Number(body.odometerKm);
  const unitPrice = Number(body.unitPrice);
  const date = new Date(body.date);
  const driverId = body.driverId ? String(body.driverId) : undefined;

  if (!vehicleId || !Number.isFinite(liters) || !Number.isFinite(odometerKm) || !Number.isFinite(unitPrice)) {
    return NextResponse.json({ error: "Campos obrigatorios invalidos" }, { status: 400 });
  }

  let lastLog: { odometerKm: unknown } | null = null;
  try {
    lastLog = await prisma.fuelLog.findFirst({
      where: { vehicleId },
      orderBy: { odometerKm: "desc" },
    });
  } catch {
    lastLog = null;
  }

  if (lastLog && odometerKm < Number(lastLog.odometerKm)) {
    return NextResponse.json(
      { error: "KM atual nao pode ser menor que o ultimo KM registrado para o veiculo" },
      { status: 400 }
    );
  }

  const totalValue = liters * unitPrice;
  const deltaKm = lastLog ? odometerKm - Number(lastLog.odometerKm) : 0;
  const kmPerLiter = deltaKm > 0 && liters > 0 ? deltaKm / liters : 0;
  const costPerKm = deltaKm > 0 ? totalValue / deltaKm : 0;

   try {
     const log = await prisma.fuelLog.create({
       data: {
         vehicleId,
         driverId,
         date,
         liters,
         unitPrice,
         totalValue,
         odometerKm,
         kmPerLiter,
         costPerKm,
       },
     });
     return NextResponse.json(log, { status: 201 });
   } catch {
     const mock = {
       id: `local-fuel-${Math.random().toString(36).slice(2, 8)}`,
       vehicleId,
       driverId,
       date,
       liters,
       unitPrice,
       totalValue,
       odometerKm,
       kmPerLiter,
       costPerKm,
       createdAt: new Date().toISOString(),
     };
     localFuelLogs.unshift(mock);
     return NextResponse.json(mock, { status: 201 });
   }
 }
