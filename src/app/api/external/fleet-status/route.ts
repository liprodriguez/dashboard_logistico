 import { prisma } from "@/lib/prisma";
 import { NextResponse } from "next/server";
 import { sampleVehicles, sampleOrders } from "@/lib/sample-data";
 
 export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany();
    const orders = await prisma.order.findMany({
      where: { status: { in: ["EM_ROTA", "PREPARANDO", "ATRASADO"] } },
    });
    return NextResponse.json({ vehicles, orders });
  } catch {
    const orders = sampleOrders.filter((o) =>
      ["EM_ROTA", "PREPARANDO", "ATRASADO"].includes(o.status)
    );
    return NextResponse.json({ vehicles: sampleVehicles, orders });
  }
}
