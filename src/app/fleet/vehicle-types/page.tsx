 "use client";

import { useState } from "react";
import Link from "next/link";

type VehicleType = {
  id: string;
  name: string;
  description?: string;
  category?: string;
  active: boolean;
};

const STORAGE_KEY = "vehicle-types";

function loadFromStorage(): VehicleType[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VehicleType[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function saveToStorage(types: VehicleType[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(types));
  } catch {}
}

export default function VehicleTypesPage() {
  const [types, setTypes] = useState<VehicleType[]>(() => loadFromStorage());
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Rodoviario");
  const [active, setActive] = useState(true);
  const [search, setSearch] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const next: VehicleType = {
      id: `type-${Math.random().toString(36).slice(2, 8)}`,
      name: trimmed,
      description: description.trim() || undefined,
      category: category || undefined,
      active,
    };
    setTypes((prev) => {
      const updated = [next, ...prev];
      saveToStorage(updated);
      return updated;
    });
    setName("");
    setDescription("");
    setCategory("Rodoviario");
    setActive(true);
  }

  function toggleActive(id: string) {
    setTypes((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, active: !t.active } : t));
      saveToStorage(updated);
      return updated;
    });
  }

  const filtered = types.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.category ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-4">
        <Link href="/fleet" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Frota
        </Link>
      </div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Tipos de Veiculo</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Cadastre categorias como Truck, Carreta, VLC e associe no cadastro de veiculos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 glass p-4 rounded-xl border border-white/10 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Nome do Tipo</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Truck 3/4, Carreta LS"
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Categoria</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>Rodoviario</option>
              <option>Urbano</option>
              <option>Leve</option>
              <option>Pesado</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm mb-1">Descricao</label>
          <input
            className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Opcional"
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="rounded border-white/20 bg-black/20"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Ativo
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition disabled:opacity-50"
          >
            Salvar Tipo
          </button>
        </div>
      </form>

      <div className="mt-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Tipos Cadastrados</h3>
          <input
            className="text-sm rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            placeholder="Pesquisar por nome ou categoria"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="glass rounded-xl overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="text-left px-4 py-2">Nome</th>
                <th className="text-left px-4 py-2">Categoria</th>
                <th className="text-left px-4 py-2">Descricao</th>
                <th className="text-left px-4 py-2">Status</th>
                <th className="text-left px-4 py-2">Acao</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-2">{t.name}</td>
                  <td className="px-4 py-2">{t.category ?? "-"}</td>
                  <td className="px-4 py-2">{t.description ?? "-"}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        t.active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"
                      }`}
                    >
                      {t.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(t.id)}
                      className="text-xs text-cyan-400 hover:text-cyan-300"
                    >
                      Alternar
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-center text-gray-500 dark:text-gray-400"
                  >
                    Nenhum tipo cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
