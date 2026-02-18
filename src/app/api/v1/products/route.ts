import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sampleProducts } from "@/lib/sample-data";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, sku: true, unit: true },
    });
    return NextResponse.json(products);
  } catch {
    return NextResponse.json(sampleProducts);
  }
}
