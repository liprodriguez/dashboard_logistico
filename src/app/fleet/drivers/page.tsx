"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type DriverPayload = {
  name: string;
  cpf?: string;
  cnhNumber?: string;
  active: boolean;
  cnhExpiresAt?: string;
};

export default function FleetDriversPage() {
  const [form, setForm] = useState<DriverPayload>({
    name: "",
    cpf: "",
    cnhNumber: "",
    active: true,
    cnhExpiresAt: "",
  });
  const [statusLabel, setStatusLabel] = useState("Ativo");
  const [cnhCategoria, setCnhCategoria] = useState("B");
  const [telefone, setTelefone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [drivers, setDrivers] = useState<
    { id: string; name: string; cpf?: string | null; cnhNumber?: string | null; active: boolean }[]
  >([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/v1/drivers", { cache: "no-store" });
        if (!res.ok) throw new Error("Falha ao carregar motoristas");
        const json = (await res.json()) as typeof drivers;
        if (!cancelled) setDrivers(json);
      } catch {}
    }
    load();
    const id = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage(null);
      const res = await fetch("/api/v1/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          cpf: form.cpf,
          cnhNumber: form.cnhNumber,
          active: form.active,
          cnhExpiresAt: form.cnhExpiresAt ? new Date(form.cnhExpiresAt).toISOString() : undefined,
        }),
      });
      if (!res.ok) throw new Error("Falha ao salvar motorista");
      setMessage("Motorista cadastrado com sucesso");
      setForm({ name: "", cpf: "", cnhNumber: "", active: true, cnhExpiresAt: "" });
      setStatusLabel("Ativo");
      setCnhCategoria("B");
      setTelefone("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-4">
        <Link href="/fleet" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Frota
        </Link>
      </div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Cadastro de Motorista</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Nome, CNH, CPF e status operacional.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 glass p-4 rounded-xl border border-white/10">
        <div>
          <label className="block text-sm mb-1">Nome Completo</label>
          <input
            className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">CPF</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.cpf ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, cpf: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">CNH Número</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.cnhNumber ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, cnhNumber: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Status</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={statusLabel}
              onChange={(e) => {
                const v = e.target.value;
                setStatusLabel(v);
                setForm((f) => ({ ...f, active: v !== "Inativo" }));
              }}
            >
              <option>Ativo</option>
              <option>Inativo</option>
              <option>Em Viagem</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">CNH Categoria</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={cnhCategoria}
              onChange={(e) => setCnhCategoria(e.target.value)}
            >
              <option>B</option>
              <option>C</option>
              <option>D</option>
              <option>E</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">CNH Validade</label>
            <input
              type="date"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.cnhExpiresAt ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, cnhExpiresAt: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Telefone</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm mb-1">Foto</label>
          <input
            type="file"
            accept="image/*"
            className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition disabled:opacity-50"
        >
          {loading ? "Salvando..." : "Salvar"}
        </button>
      </form>

      {message && (
        <p className="mt-3 text-sm">{message}</p>
      )}

      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Motoristas Cadastrados</h3>
          <input
            className="text-sm rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            placeholder="Pesquisar por nome ou CPF"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="glass rounded-xl overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="text-left px-4 py-2">Nome</th>
                <th className="text-left px-4 py-2">CPF</th>
                <th className="text-left px-4 py-2">CNH</th>
                <th className="text-left px-4 py-2">Status</th>
                <th className="text-left px-4 py-2">Ação</th>
              </tr>
            </thead>
            <tbody>
              {drivers
                .filter(
                  (d) =>
                    d.name.toLowerCase().includes(search.toLowerCase()) ||
                    (d.cpf ?? "").toLowerCase().includes(search.toLowerCase())
                )
                .map((d) => (
                  <tr key={d.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2">{d.name}</td>
                    <td className="px-4 py-2">{d.cpf ?? "-"}</td>
                    <td className="px-4 py-2">{d.cnhNumber ?? "-"}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          d.active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {d.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={async () => {
                          await fetch(`/api/v1/drivers/${d.id}/status`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ active: !d.active }),
                          });
                        }}
                        className={`px-2 py-1 rounded text-xs ${
                          d.active ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {d.active ? "Inativar" : "Ativar"}
                      </button>
                    </td>
                  </tr>
                ))}
              {drivers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                    Nenhum motorista cadastrado.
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
