 import { prisma } from "@/lib/prisma";
 import { NextResponse } from "next/server";
 
 export async function POST(req: Request) {
  const body = await req.json();
  const order = await prisma.order.upsert({
    where: { externalId: body.externalId },
    update: body,
    create: body,
  });
  return NextResponse.json(order, { status: 201 });
 }
