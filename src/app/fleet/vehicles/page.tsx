"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type VehiclePayload = {
  plate: string;
  model: string;
  brand?: string;
  year?: number;
  capacityKg: number;
  initialOdometer: number;
  active: boolean;
};

const vehicleBrands = ["Volkswagen", "Mercedes-Benz", "Volvo", "Scania", "Iveco", "DAF", "Ford"];

const vehicleModels = [
  "Constellation 24.280",
  "Constellation 17.280",
  "Axor 1933",
  "Actros 2546",
  "FH 540",
  "FMX 460",
  "R 440",
  "R 500",
  "Stralis 440",
  "XF 105",
];

type VehicleType = {
  id: string;
  name: string;
  active: boolean;
};

const TYPE_STORAGE_KEY = "vehicle-types";

function loadVehicleTypes(): VehicleType[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TYPE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VehicleType[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((t) => t.active);
  } catch {
    return [];
  }
}

type TypeMap = Record<string, string>;

const TYPE_MAP_KEY = "vehicle-type-map";

function loadTypeMap(): TypeMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(TYPE_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as TypeMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveTypeMap(map: TypeMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TYPE_MAP_KEY, JSON.stringify(map));
  } catch {}
}

export default function FleetVehiclesPage() {
  const [form, setForm] = useState<VehiclePayload>({
    plate: "",
    model: "",
    brand: "",
    year: new Date().getFullYear(),
    capacityKg: 0,
    initialOdometer: 0,
    active: true,
  });
  const [statusManutencao, setStatusManutencao] = useState("Normal");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<
    { id: string; plate: string; model: string; brand?: string | null; year?: number | null; active: boolean }[]
  >([]);
  const [search, setSearch] = useState("");
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState("");
  const [typeMap, setTypeMap] = useState<TypeMap>({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/v1/vehicles", { cache: "no-store" });
        if (!res.ok) throw new Error("Falha ao carregar veiculos");
        const json = (await res.json()) as typeof vehicles;
        if (!cancelled) setVehicles(json);
      } catch {}
    }
    load();
    if (typeof window !== "undefined") {
      setVehicleTypes(loadVehicleTypes());
      setTypeMap(loadTypeMap());
    }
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
      const res = await fetch("/api/v1/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Falha ao salvar veiculo");
      setMessage("Veiculo cadastrado com sucesso");
      setForm({
        plate: "",
        model: "",
        brand: "",
        year: new Date().getFullYear(),
        capacityKg: 0,
        initialOdometer: 0,
        active: true,
      });
      setStatusManutencao("Normal");
      if (selectedTypeId && form.plate) {
        const nextMap = { ...typeMap, [form.plate.toUpperCase()]: selectedTypeId };
        setTypeMap(nextMap);
        saveTypeMap(nextMap);
      }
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
        <h2 className="text-2xl font-bold mb-1">Cadastro de Veiculos</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Placa, modelo/marca, ano, tipo e capacidade de carga.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 glass p-4 rounded-xl border border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">Placa</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.plate}
              onChange={(e) => setForm((f) => ({ ...f, plate: e.target.value.toUpperCase() }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Modelo</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.model}
              onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              required
            >
              <option value="">Selecione um modelo</option>
              {vehicleModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Marca</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.brand ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
            >
              <option value="">Selecione uma marca</option>
              {vehicleBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">Ano</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg:white/5 border border-white/15 px-3 py-2"
              value={form.year ?? new Date().getFullYear()}
              onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Tipo</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={selectedTypeId}
              onChange={(e) => setSelectedTypeId(e.target.value)}
            >
              <option value="">Selecione um tipo</option>
              {vehicleTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Status de Manutencao</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={statusManutencao}
              onChange={(e) => setStatusManutencao(e.target.value)}
            >
              <option>Normal</option>
              <option>Agendada</option>
              <option>Urgente</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">Capacidade de Carga (kg)</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.capacityKg}
              onChange={(e) => setForm((f) => ({ ...f, capacityKg: Number(e.target.value) }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Odometro Inicial (km)</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.initialOdometer}
              onChange={(e) => setForm((f) => ({ ...f, initialOdometer: Number(e.target.value) }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Ativo</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.active ? "Sim" : "Nao"}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.value === "Sim" }))}
            >
              <option>Sim</option>
              <option>Nao</option>
            </select>
          </div>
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
          <h3 className="text-lg font-semibold">Veiculos Cadastrados</h3>
          <input
            className="text-sm rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            placeholder="Pesquisar por placa ou modelo"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="glass rounded-xl overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="text-left px-4 py-2">Placa</th>
                <th className="text-left px-4 py-2">Modelo</th>
                <th className="text-left px-4 py-2">Marca</th>
                <th className="text-left px-4 py-2">Tipo</th>
                <th className="text-left px-4 py-2">Ano</th>
                <th className="text-left px-4 py-2">Status</th>
                <th className="text-left px-4 py-2">Ação</th>
              </tr>
            </thead>
            <tbody>
              {vehicles
                .filter(
                  (v) =>
                    v.plate.toLowerCase().includes(search.toLowerCase()) ||
                    v.model.toLowerCase().includes(search.toLowerCase())
                )
                .map((v) => (
                  <tr key={v.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2">{v.plate}</td>
                    <td className="px-4 py-2">{v.model}</td>
                    <td className="px-4 py-2">{v.brand ?? "-"}</td>
                    <td className="px-4 py-2">
                      {(() => {
                        const typeId = typeMap[v.plate.toUpperCase()];
                        const t = vehicleTypes.find((vt) => vt.id === typeId);
                        return t?.name ?? "-";
                      })()}
                    </td>
                    <td className="px-4 py-2">{v.year ?? "-"}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          v.active ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"
                        }`}
                      >
                        {v.active ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={async () => {
                          await fetch(`/api/v1/vehicles/${v.id}/status`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ active: !v.active }),
                          });
                        }}
                        className={`px-2 py-1 rounded text-xs ${
                          v.active ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {v.active ? "Inativar" : "Ativar"}
                      </button>
                    </td>
                  </tr>
                ))}
              {vehicles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                    Nenhum veiculo cadastrado.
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
