import Link from "next/link";

type PayableRow = {
  id: string;
  description: string;
  dueDate: string;
  nominalValue: number;
  totalValue: number;
  status: "PENDENTE" | "PAGO" | "ATRASADO";
};

async function fetchPayables() {
  const res = await fetch("/api/v1/payables", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Falha ao carregar titulos");
  return res.json() as Promise<PayableRow[]>;
}

type Bucket = {
  label: string;
  from: number;
  to: number;
};

const buckets: Bucket[] = [
  { label: "0-7 dias", from: 0, to: 7 },
  { label: "8-15 dias", from: 8, to: 15 },
  { label: "16-30 dias", from: 16, to: 30 },
  { label: "31+ dias", from: 31, to: 365 },
];

export default async function CashflowPage() {
  const payables: PayableRow[] = await fetchPayables();
  const today = new Date();

  const bucketTotals = buckets.map((b) => {
    const total = payables.reduce((acc: number, p: PayableRow) => {
      const due = new Date(p.dueDate);
      const diffDays = Math.floor(
        (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= b.from && diffDays <= b.to && p.status !== "PAGO") {
        return acc + Number(p.nominalValue);
      }
      return acc;
    }, 0);
    return { label: b.label, total };
  });

  return (
    <div className="p-6">
      <div className="mb-4">
        <Link href="/finance" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Financeiro
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Fluxo de Caixa (Saidas)</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Projecao simplificada do contas a pagar em bucket de dias.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {bucketTotals.map((b) => (
          <div key={b.label} className="glass rounded-xl p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {b.label}
            </p>
            <p className="text-xl font-bold mt-1">
              R$ {b.total.toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
