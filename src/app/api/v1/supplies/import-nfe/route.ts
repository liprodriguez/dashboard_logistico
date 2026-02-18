import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseNfe } from "@/services/nfe-parser";

export async function POST(req: Request) {
  const body = await req.json();
  const xml = String(body.xml ?? "");
  if (!xml) {
    return NextResponse.json({ error: "XML obrigatorio" }, { status: 400 });
  }

  try {
    const parsed = parseNfe(xml);

    const existing = await prisma.nfeInvoice.findUnique({
      where: { accessKey: parsed.accessKey },
    });
    if (existing) {
      return NextResponse.json(
        { error: "NF-e ja importada para esta chave de acesso" },
        { status: 409 }
      );
    }

    const supplier = await prisma.supplier.upsert({
      where: { cnpj: parsed.supplier.cnpj },
      update: {
        name: parsed.supplier.name,
        ie: parsed.supplier.ie ?? undefined,
      },
      create: {
        name: parsed.supplier.name,
        cnpj: parsed.supplier.cnpj,
        ie: parsed.supplier.ie ?? undefined,
      },
    });

    const invoice = await prisma.nfeInvoice.create({
      data: {
        accessKey: parsed.accessKey,
        supplierId: supplier.id,
        issueDate: new Date(parsed.issueDate),
        totalValue: parsed.totalValue,
      },
    });

    const existingMappings = await prisma.supplierProduct.findMany({
      where: { supplierId: supplier.id },
      include: { product: true },
    });

    const itemsToCreate = parsed.items.map((item) => {
      const mapping = existingMappings.find(
        (m) => m.supplierCode === item.supplierCode
      );
      return {
        invoiceId: invoice.id,
        supplierCode: item.supplierCode,
        description: item.description,
        quantity: item.quantity,
        unitValue: item.unitValue,
        totalValue: item.totalValue,
        productId: mapping?.productId ?? null,
      };
    });

    const createdItems = await prisma.$transaction(async (tx) => {
      const created = await Promise.all(
        itemsToCreate.map((data) => tx.nfeItem.create({ data }))
      );

      const stockMovementsData = created
        .filter((i) => i.productId)
        .map((i) => ({
          productId: i.productId as string,
          invoiceItemId: i.id,
          quantity: i.quantity,
          direction: "IN" as const,
        }));

      if (stockMovementsData.length > 0) {
        await tx.stockMovement.createMany({ data: stockMovementsData });
      }

      if (parsed.duplicates.length > 0) {
        await tx.payable.createMany({
          data: parsed.duplicates.map((dup) => ({
            invoiceId: invoice.id,
            description: `NF ${parsed.accessKey} - Parcela ${dup.number ?? ""}`.trim(),
            dueDate: new Date(dup.dueDate),
            nominalValue: dup.nominalValue,
            status: "PENDENTE",
            interestRate: 0,
          })),
        });
      }

      return created;
    });

    const unmappedItems = createdItems
      .filter((i) => !i.productId)
      .map((i) => ({
        id: i.id,
        supplierCode: i.supplierCode,
        description: i.description,
        quantity: i.quantity,
      }));

    return NextResponse.json({
      invoiceId: invoice.id,
      supplier,
      totalValue: invoice.totalValue,
      importedItems: createdItems.length,
      unmappedItems,
    });
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Erro ao importar NF-e";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
