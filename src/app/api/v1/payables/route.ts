import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { samplePayables } from "@/lib/sample-data";

function computeStatus(dueDate: Date, paidAt?: Date | null) {
  if (paidAt) return "PAGO";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today ? "ATRASADO" : "PENDENTE";
}

export async function GET() {
  let rows:
    | {
        id: string;
        description: string;
        dueDate: Date;
        nominalValue: unknown;
        interestRate: unknown;
        paidAt?: Date | null;
        status?: string;
      }[]
    | null = null;
  try {
    rows = await prisma.payable.findMany({
      orderBy: { dueDate: "asc" },
      select: {
        id: true,
        description: true,
        dueDate: true,
        nominalValue: true,
        interestRate: true,
        paidAt: true,
        status: true,
      },
    });
  } catch {
    rows = samplePayables.map((p) => ({
      id: p.id,
      description: p.description,
      dueDate: new Date(p.dueDate),
      nominalValue: p.nominalValue,
      interestRate: p.interestRate,
      paidAt: null,
      status: p.status,
    }));
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const enriched = rows.map((p) => {
    const due = new Date(p.dueDate);
    const daysLate = p.paidAt
      ? 0
      : Math.max(
          Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)),
          0
        );
    const totalValue =
      Number(p.nominalValue) * (1 + Number(p.interestRate) * daysLate);
    const status = computeStatus(due, p.paidAt ?? null);
    return {
      id: p.id,
      description: p.description,
      dueDate: p.dueDate,
      nominalValue: p.nominalValue,
      totalValue,
      status,
    };
  });

  return NextResponse.json(enriched);
}
