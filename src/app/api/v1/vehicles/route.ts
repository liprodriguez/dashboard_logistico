 import { prisma } from "@/lib/prisma";
 import { NextResponse } from "next/server";
 
 const localVehicles: {
   id: string;
   plate: string;
   model: string;
   brand?: string | null;
   year?: number | null;
   capacityKg?: number | null;
   initialOdometer?: number | null;
   active: boolean;
   createdAt: string;
   updatedAt: string;
 }[] = [];
 
 export async function GET() {
   try {
     const vehicles = await prisma.vehicle.findMany({ orderBy: { updatedAt: "desc" } });
     return NextResponse.json(vehicles);
   } catch {
     return NextResponse.json(localVehicles);
   }
 }
 
 export async function POST(req: Request) {
   const body = await req.json();
   try {
     const v = await prisma.vehicle.create({ data: body });
     return NextResponse.json(v, { status: 201 });
   } catch {
     const mock = {
       id: `local-vehicle-${Math.random().toString(36).slice(2, 8)}`,
       plate: String(body.plate ?? "").toUpperCase(),
       model: String(body.model ?? ""),
       brand: body.brand ?? null,
       year: body.year ?? null,
       capacityKg: body.capacityKg ?? null,
       initialOdometer: body.initialOdometer ?? null,
       active: Boolean(body.active ?? true),
       createdAt: new Date().toISOString(),
       updatedAt: new Date().toISOString(),
     };
     localVehicles.unshift(mock);
     return NextResponse.json(mock, { status: 201 });
   }
 }
