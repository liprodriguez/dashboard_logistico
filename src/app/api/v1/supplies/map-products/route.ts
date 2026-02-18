import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.json();
  const mappings = body.mappings as
    | { itemId: string; productId?: string; createProductName?: string }[]
    | undefined;

  if (!mappings || mappings.length === 0) {
    return NextResponse.json({ error: "Nenhum mapeamento informado" }, { status: 400 });
  }

  const firstItem = await prisma.nfeItem.findUnique({
    where: { id: mappings[0].itemId },
    include: { invoice: { include: { supplier: true } } },
  });
  if (!firstItem || !firstItem.invoice?.supplier) {
    return NextResponse.json({ error: "NF-e nao encontrada" }, { status: 404 });
  }
  const supplierId = firstItem.invoice.supplier.id;

  await prisma.$transaction(async (tx) => {
    for (const m of mappings) {
      const item = await tx.nfeItem.findUnique({ where: { id: m.itemId } });
      if (!item) continue;

      let productId = m.productId;
      if (!productId && m.createProductName) {
        const product = await tx.product.create({
          data: {
            name: m.createProductName,
          },
        });
        productId = product.id;
      }

      if (!productId) continue;

      await tx.nfeItem.update({
        where: { id: item.id },
        data: { productId },
      });

      await tx.supplierProduct.upsert({
        where: {
          supplierId_supplierCode: {
            supplierId,
            supplierCode: item.supplierCode,
          },
        },
        update: {
          productId,
          supplierDescription: item.description,
        },
        create: {
          supplierId,
          productId,
          supplierCode: item.supplierCode,
          supplierDescription: item.description,
        },
      });

      await tx.stockMovement.create({
        data: {
          productId,
          invoiceItemId: item.id,
          quantity: item.quantity,
          direction: "IN",
        },
      });
    }
  });

  return NextResponse.json({ ok: true });
}

