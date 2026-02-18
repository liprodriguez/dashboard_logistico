import Link from "next/link";

type InvoiceRow = {
  id: string;
  accessKey: string;
  supplierName: string;
  issueDate: string;
  totalValue: number;
};

async function fetchInvoices() {
  const res = await fetch("/api/v1/supplies/invoices", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Falha ao carregar NF-e");
  return res.json() as Promise<InvoiceRow[]>;
}

export default async function SuppliesInvoicesPage() {
  const invoices: InvoiceRow[] = await fetchInvoices();

  return (
    <div className="p-6">
      <div className="mb-4">
        <Link href="/supplies" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Suprimentos
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Notas Fiscais Importadas</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Origem: XML NF-e 4.00
        </p>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="text-left px-4 py-2">Chave de Acesso</th>
              <th className="text-left px-4 py-2">Fornecedor</th>
              <th className="text-left px-4 py-2">Emissao</th>
              <th className="text-right px-4 py-2">Valor Total</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                >
                  Nenhuma NF-e importada ate o momento.
                </td>
              </tr>
            )}
            {invoices.map((inv) => (
              <tr
                key={inv.id}
                className="border-t border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-2 font-mono text-xs">
                  {inv.accessKey}
                </td>
                <td className="px-4 py-2">{inv.supplierName}</td>
                <td className="px-4 py-2">
                  {new Date(inv.issueDate).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-2 text-right">
                  R$ {Number(inv.totalValue).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
