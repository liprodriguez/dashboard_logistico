import Link from "next/link";

export default function SuppliesPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Suprimentos</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Importacao de NF-e, fornecedores e catalogo de produtos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/supplies/invoices"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Importacao NF-e</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Visualize notas importadas e acompanhe itens mapeados.
          </p>
        </Link>

        <Link
          href="/supplies/suppliers"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Gestao de Fornecedores</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Base de CNPJs que abastecem a operacao.
          </p>
        </Link>

        <Link
          href="/supplies/catalog"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Catalogo de Produtos</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Itens consolidados e mapeados para estoque.
          </p>
        </Link>
      </div>
    </div>
  );
}

