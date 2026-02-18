 import { prisma } from "@/lib/prisma";
 import type { OrderStatus } from "@prisma/client";
 
 type EntityType = "ORDER" | "VEHICLE" | "DRIVER";
 
 export async function logStatusChange(params: {
  entityType: EntityType;
  entityId: string;
  from?: string | null;
  to?: string | null;
  reason?: string | null;
  orderId?: string | null;
  vehicleId?: string | null;
  driverId?: string | null;
 }) {
  await prisma.statusLog.create({
    data: {
      entityType: params.entityType,
      entityId: params.entityId,
      from: params.from ?? null,
      to: params.to ?? null,
      reason: params.reason ?? null,
      orderId: params.orderId ?? null,
      vehicleId: params.vehicleId ?? null,
      driverId: params.driverId ?? null,
    },
  });
 }
 
 export async function updateOrderStatus(orderId: string, status: OrderStatus, reason?: string) {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) throw new Error("Order not found");
  if (existing.status === status) return existing;
  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });
  await logStatusChange({
    entityType: "ORDER",
    entityId: orderId,
    from: existing.status,
    to: status,
    reason,
    orderId,
  });
  return updated;
 }
 
 export async function updateVehicleActive(vehicleId: string, active: boolean, reason?: string) {
  const existing = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!existing) throw new Error("Vehicle not found");
  if (existing.active === active) return existing;
  const updated = await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { active },
  });
  await logStatusChange({
    entityType: "VEHICLE",
    entityId: vehicleId,
    from: existing.active ? "ATIVO" : "INATIVO",
    to: active ? "ATIVO" : "INATIVO",
    reason,
    vehicleId,
  });
  return updated;
 }
 
 export async function updateDriverActive(driverId: string, active: boolean, reason?: string) {
  const existing = await prisma.driver.findUnique({ where: { id: driverId } });
  if (!existing) throw new Error("Driver not found");
  if (existing.active === active) return existing;
  const updated = await prisma.driver.update({
    where: { id: driverId },
    data: { active },
  });
  await logStatusChange({
    entityType: "DRIVER",
    entityId: driverId,
    from: existing.active ? "ATIVO" : "INATIVO",
    to: active ? "ATIVO" : "INATIVO",
    reason,
    driverId,
  });
  return updated;
 }
