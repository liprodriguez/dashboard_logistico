import Link from "next/link";

export default function FinancePage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Financeiro</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Visao de contas a pagar e fluxo de caixa projetado.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/finance/payables"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Contas a Pagar</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Titulos derivados de NF-e com calculo de juros.
          </p>
        </Link>

        <Link
          href="/finance/cashflow"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Fluxo de Caixa</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Projecao simplificada de saidas.
          </p>
        </Link>
      </div>
    </div>
  );
}
