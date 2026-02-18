 import { NextResponse } from "next/server";
 import { updateOrderStatus } from "@/lib/audit";
 import { OrderStatus } from "@prisma/client";
 
 type Params = { params: { id: string } };
 
 export async function PATCH(req: Request, { params }: Params) {
  const body = await req.json();
  const status = body.status as OrderStatus;
  const reason = body.reason as string | undefined;
  const updated = await updateOrderStatus(params.id, status, reason);
  return NextResponse.json(updated);
 }
