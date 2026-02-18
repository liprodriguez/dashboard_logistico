import Link from "next/link";

type ProductRow = {
  id: string;
  name: string;
  sku?: string | null;
  unit?: string | null;
};

async function fetchProducts() {
  const res = await fetch("/api/v1/products", {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Falha ao carregar produtos");
  return res.json() as Promise<ProductRow[]>;
}

export default async function CatalogPage() {
  const products: ProductRow[] = await fetchProducts();

  return (
    <div className="p-6">
      <div className="mb-4">
        <Link href="/supplies" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Suprimentos
        </Link>
      </div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Catalogo de Produtos</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Itens consolidados e mapeados a partir de NF-e.
        </p>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="text-left px-4 py-2">Nome</th>
              <th className="text-left px-4 py-2">SKU</th>
              <th className="text-left px-4 py-2">Unidade</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                >
                  Nenhum produto cadastrado.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-t border-white/5 hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-2">{p.name}</td>
                <td className="px-4 py-2 font-mono text-xs">
                  {p.sku ?? "-"}
                </td>
                <td className="px-4 py-2">{p.unit ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
