import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sampleInvoices } from "@/lib/sample-data";

export async function GET() {
  try {
    const invoices = await prisma.nfeInvoice.findMany({
      orderBy: { issueDate: "desc" },
      include: { supplier: true },
    });
    return NextResponse.json(
      invoices.map((i) => ({
        id: i.id,
        accessKey: i.accessKey,
        supplierName: i.supplier.name,
        issueDate: i.issueDate,
        totalValue: i.totalValue,
      }))
    );
  } catch {
    return NextResponse.json(sampleInvoices);
  }
}
