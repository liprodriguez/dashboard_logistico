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

export default async function PayablesPage() {
  const payables: PayableRow[] = await fetchPayables();

  const totalNominal = payables.reduce(
    (acc: number, p: PayableRow) => acc + Number(p.nominalValue),
    0
  );
  const totalComJuros = payables.reduce(
    (acc: number, p: PayableRow) => acc + Number(p.totalValue),
    0
  );

  return (
    <div className="p-6">
      <div className="mb-4">
        <Link href="/finance" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Financeiro
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Contas a Pagar</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Titulos derivados de NF-e com juros simples por dia de atraso.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="glass rounded-xl p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Valor Nominal em Aberto
          </p>
          <p className="text-2xl font-bold mt-1">
            R$ {totalNominal.toFixed(2)}
          </p>
        </div>
        <div className="glass rounded-xl p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Valor Corrigido c/ Juros
          </p>
          <p className="text-2xl font-bold mt-1">
            R$ {totalComJuros.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="text-left px-4 py-2">Descricao</th>
              <th className="text-left px-4 py-2">Vencimento</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-right px-4 py-2">Nominal</th>
              <th className="text-right px-4 py-2">Com Juros</th>
            </tr>
          </thead>
          <tbody>
            {payables.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                >
                  Nenhum titulo encontrado.
                </td>
              </tr>
            )}
            {payables.map((p) => (
              <tr
                key={p.id}
                className="border-t border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-2">{p.description}</td>
                <td className="px-4 py-2">
                  {new Date(p.dueDate).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      p.status === "PAGO"
                        ? "bg-green-500/20 text-green-400"
                        : p.status === "ATRASADO"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  R$ {Number(p.nominalValue).toFixed(2)}
                </td>
                <td className="px-4 py-2 text-right">
                  R$ {Number(p.totalValue).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
