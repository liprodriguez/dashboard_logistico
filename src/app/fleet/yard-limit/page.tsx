"use client";

import { useState } from "react";

type OpType = "Carga" | "Descarga";

type ConfigRow = {
  opType: OpType;
  leadTimeHours: number;
  box?: string;
  statusFila?: string;
};

export default function YardLimitPage() {
  const [rows, setRows] = useState<ConfigRow[]>(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("yard-limit-config") : null;
      if (raw) return JSON.parse(raw) as ConfigRow[];
    } catch {}
    return [
      { opType: "Carga", leadTimeHours: 2, box: "A1", statusFila: "Normal" },
      { opType: "Descarga", leadTimeHours: 3, box: "B3", statusFila: "Normal" },
    ];
  });
  const [message, setMessage] = useState<string | null>(null);

  function updateRow(idx: number, patch: Partial<ConfigRow>) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  function addRow() {
    setRows((prev) => [...prev, { opType: "Carga", leadTimeHours: 2 }]);
  }

  function save() {
    try {
      window.localStorage.setItem("yard-limit-config", JSON.stringify(rows));
      setMessage("Configuracao salva");
      setTimeout(() => setMessage(null), 2000);
    } catch {
      setMessage("Falha ao salvar configuracao");
    }
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Limite de Patio</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Defina tempo estimado (lead time) por tipo de operacao, box/docas e status da fila.
        </p>
      </div>

      <div className="glass rounded-xl border border-white/10 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="text-left px-4 py-2">Tipo de Operacao</th>
              <th className="text-left px-4 py-2">Lead Time (h)</th>
              <th className="text-left px-4 py-2">Box/Doca</th>
              <th className="text-left px-4 py-2">Status da Fila</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-t border-white/5">
                <td className="px-4 py-2">
                  <select
                    className="rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-1"
                    value={row.opType}
                    onChange={(e) => updateRow(idx, { opType: e.target.value as OpType })}
                  >
                    <option>Carga</option>
                    <option>Descarga</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    className="w-24 rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-1"
                    value={row.leadTimeHours}
                    onChange={(e) => updateRow(idx, { leadTimeHours: Number(e.target.value) })}
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    className="rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-1"
                    value={row.box ?? ""}
                    onChange={(e) => updateRow(idx, { box: e.target.value })}
                  />
                </td>
                <td className="px-4 py-2">
                  <select
                    className="rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-1"
                    value={row.statusFila ?? "Normal"}
                    onChange={(e) => updateRow(idx, { statusFila: e.target.value })}
                  >
                    <option>Normal</option>
                    <option>Lento</option>
                    <option>Parado</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button
          onClick={addRow}
          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15"
        >
          Adicionar Linha
        </button>
        <button
          onClick={save}
          className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400"
        >
          Salvar
        </button>
        {message && <span className="text-sm">{message}</span>}
      </div>
    </div>
  );
}
