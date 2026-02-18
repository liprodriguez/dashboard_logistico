import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const localDrivers: {
  id: string;
  name: string;
  cpf?: string | null;
  cnhNumber?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}[] = [];
 
export async function GET() {
  try {
    const drivers = await prisma.driver.findMany({ orderBy: { updatedAt: "desc" } });
    return NextResponse.json(drivers);
  } catch {
    return NextResponse.json(localDrivers);
  }
}
 
 export async function POST(req: Request) {
  const body = await req.json();
  try {
    const d = await prisma.driver.create({ data: body });
    return NextResponse.json(d, { status: 201 });
  } catch {
    const mock = {
      id: `local-driver-${Math.random().toString(36).slice(2, 8)}`,
      name: String(body.name ?? ""),
      cpf: body.cpf ?? null,
      cnhNumber: body.cnhNumber ?? null,
      active: Boolean(body.active ?? true),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    localDrivers.unshift(mock);
    return NextResponse.json(mock, { status: 201 });
  }
 }
