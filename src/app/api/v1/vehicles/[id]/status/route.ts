 import { NextResponse } from "next/server";
 import { updateVehicleActive } from "@/lib/audit";
 
 type Params = { params: { id: string } };
 
 export async function PATCH(req: Request, { params }: Params) {
  const body = await req.json();
  const active = Boolean(body.active);
  const reason = body.reason as string | undefined;
  const updated = await updateVehicleActive(params.id, active, reason);
  return NextResponse.json(updated);
 }
