import Link from "next/link";

type SupplierRow = {
  id: string;
  name: string;
  cnpj: string;
  ie?: string | null;
};

async function fetchSuppliers() {
  const res = await fetch("/api/v1/suppliers", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Falha ao carregar fornecedores");
  return res.json() as Promise<SupplierRow[]>;
}

export default async function SuppliersPage() {
  const suppliers: SupplierRow[] = await fetchSuppliers();

  return (
    <div className="p-6">
      <div className="mb-4">
        <Link href="/supplies" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Suprimentos
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Fornecedores</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Base consolidada de parceiros de suprimentos.
        </p>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="text-left px-4 py-2">Nome</th>
              <th className="text-left px-4 py-2">CNPJ</th>
              <th className="text-left px-4 py-2">IE</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                >
                  Nenhum fornecedor cadastrado.
                </td>
              </tr>
            )}
            {suppliers.map((s) => (
              <tr
                key={s.id}
                className="border-t border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-2">{s.name}</td>
                <td className="px-4 py-2 font-mono text-xs">{s.cnpj}</td>
                <td className="px-4 py-2">{s.ie ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
