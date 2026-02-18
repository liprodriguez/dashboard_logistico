"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type FuelPayload = {
  vehicleId: string;
  driverId?: string;
  date: string;
  liters: number;
  unitPrice: number;
  totalValue: number;
  odometerKm: number;
};

type DriverOption = { id: string; name: string };
type VehicleOption = { id: string; plate: string; model: string };

export default function FleetFuelPage() {
  const [form, setForm] = useState<FuelPayload>({
    vehicleId: "",
    driverId: "",
    date: new Date().toISOString().slice(0, 16),
    liters: 0,
    unitPrice: 0,
    totalValue: 0,
    odometerKm: 0,
  });
  const [tipoCombustivel, setTipoCombustivel] = useState("Diesel S10");
  const [posto, setPosto] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [logs, setLogs] = useState<
    {
      id: string;
      vehicleId: string;
      driverId?: string | null;
      date: string;
      liters: number;
      unitPrice: number;
      totalValue: number;
      odometerKm: number;
      kmPerLiter?: number | null;
      costPerKm?: number | null;
    }[]
  >([]);
  const [search, setSearch] = useState("");
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadLogs() {
      try {
        const res = await fetch("/api/v1/fuel-logs", { cache: "no-store" });
        if (!res.ok) throw new Error("Falha ao carregar abastecimentos");
        const json = (await res.json()) as typeof logs;
        if (!cancelled) setLogs(json);
      } catch {}
    }
    async function loadDriversAndVehicles() {
      try {
        const [driversRes, vehiclesRes] = await Promise.all([
          fetch("/api/v1/drivers", { cache: "no-store" }),
          fetch("/api/v1/vehicles", { cache: "no-store" }),
        ]);
        if (driversRes.ok) {
          const d = (await driversRes.json()) as { id: string; name: string }[];
          if (!cancelled) setDrivers(d);
        }
        if (vehiclesRes.ok) {
          const v = (await vehiclesRes.json()) as { id: string; plate: string; model: string }[];
          if (!cancelled) setVehicles(v);
        }
      } catch {}
    }
    loadLogs();
    loadDriversAndVehicles();
    const id = setInterval(loadLogs, 30000);
    const id2 = setInterval(loadDriversAndVehicles, 30000);
    return () => {
      cancelled = true;
      clearInterval(id);
      clearInterval(id2);
    };
  }, []);

  function recomputeTotal(unit: number, liters: number) {
    return Number((unit * liters).toFixed(2));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage(null);
      const payload: FuelPayload = {
        vehicleId: form.vehicleId,
        driverId: form.driverId || undefined,
        date: new Date(form.date).toISOString(),
        liters: form.liters,
        unitPrice: form.unitPrice,
        totalValue: form.totalValue,
        odometerKm: form.odometerKm,
      };
      const res = await fetch("/api/v1/fuel-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Falha ao registrar abastecimento");
      const created = (await res.json()) as (typeof logs)[number];
      setMessage("Abastecimento registrado com sucesso");
      setForm({
        vehicleId: "",
        driverId: "",
        date: new Date().toISOString().slice(0, 16),
        liters: 0,
        unitPrice: 0,
        totalValue: 0,
        odometerKm: 0,
      });
      setTipoCombustivel("Diesel S10");
      setPosto("");
      setLogs((prev) => [created, ...prev]);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-4">
        <Link href="/fleet" className="text-sm text-cyan-400 hover:text-cyan-300">
          ← Voltar para Frota
        </Link>
      </div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Controle de Abastecimento</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          ID Veiculo, Motorista, Odometro, litros e valor total.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 glass p-4 rounded-xl border border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Veiculo</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.vehicleId}
              onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}
              required
            >
              <option value="">Selecione um veiculo</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plate} - {v.model}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Motorista</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.driverId ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, driverId: e.target.value }))}
            >
              <option value="">Sem motorista</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Data/Hora</label>
            <input
              type="datetime-local"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Odometro (km)</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.odometerKm}
              onChange={(e) => setForm((f) => ({ ...f, odometerKm: Number(e.target.value) }))}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm mb-1">Litros</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.liters}
              onChange={(e) => {
                const liters = Number(e.target.value);
                setForm((f) => ({
                  ...f,
                  liters,
                  totalValue: recomputeTotal(f.unitPrice, liters),
                }));
              }}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Valor Unitario</label>
            <input
              type="number"
              step="0.001"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.unitPrice}
              onChange={(e) => {
                const unit = Number(e.target.value);
                setForm((f) => ({
                  ...f,
                  unitPrice: unit,
                  totalValue: recomputeTotal(unit, f.liters),
                }));
              }}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Valor Total</label>
            <input
              type="number"
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={form.totalValue}
              readOnly
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">Tipo de Combustivel</label>
            <select
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={tipoCombustivel}
              onChange={(e) => setTipoCombustivel(e.target.value)}
            >
              <option>Diesel S10</option>
              <option>Diesel S500</option>
              <option>Gasolina</option>
              <option>Etanol</option>
            </select>
          </div>
          <div>
            <label className="block text-sm mb-1">Posto/Localizacao</label>
            <input
              className="w-full rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
              value={posto}
              onChange={(e) => setPosto(e.target.value)}
            />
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
          <h3 className="text-lg font-semibold">Abastecimentos Registrados</h3>
          <input
            className="text-sm rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2"
            placeholder="Pesquisar por veículo ou motorista"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="glass rounded-xl overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="text-left px-4 py-2">Data</th>
                <th className="text-left px-4 py-2">Veiculo</th>
                <th className="text-left px-4 py-2">Motorista</th>
                <th className="text-left px-4 py-2">Litros</th>
                <th className="text-left px-4 py-2">Valor Unit.</th>
                <th className="text-left px-4 py-2">Valor Total</th>
                <th className="text-left px-4 py-2">Odometro</th>
                <th className="text-left px-4 py-2">km/L</th>
                <th className="text-left px-4 py-2">R$/km</th>
              </tr>
            </thead>
            <tbody>
              {logs
                .filter(
                  (l) =>
                    l.vehicleId.toLowerCase().includes(search.toLowerCase()) ||
                    (l.driverId ?? "").toLowerCase().includes(search.toLowerCase())
                )
                .map((l) => (
                  <tr key={l.id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2">{new Date(l.date).toLocaleString()}</td>
                    <td className="px-4 py-2 font-mono text-xs">{l.vehicleId}</td>
                    <td className="px-4 py-2 font-mono text-xs">{l.driverId ?? "-"}</td>
                    <td className="px-4 py-2">{l.liters}</td>
                    <td className="px-4 py-2">{l.unitPrice.toFixed(3)}</td>
                    <td className="px-4 py-2">{l.totalValue.toFixed(2)}</td>
                    <td className="px-4 py-2">{l.odometerKm}</td>
                    <td className="px-4 py-2">{(l.kmPerLiter ?? 0).toFixed(2)}</td>
                    <td className="px-4 py-2">{(l.costPerKm ?? 0).toFixed(3)}</td>
                  </tr>
                ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                    Nenhum abastecimento registrado.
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
