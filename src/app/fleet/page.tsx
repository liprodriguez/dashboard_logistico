"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Truck } from "lucide-react";

type OrderStatus = "RECEBIDO" | "PREPARANDO" | "EM_ROTA" | "ENTREGUE" | "ATRASADO";

type SlaType = "PADRAO" | "EXPRESSA" | "NEXT_DAY" | "SAME_DAY";

type FleetOrder = {
  id: string;
  externalId?: string | null;
  status: OrderStatus;
  emissionDate: string;
  slaType: SlaType;
  vehicleId?: string | null;
  recipient: string;
};

type FleetVehicle = {
  id: string;
  plate: string;
  model: string;
};

type LeadTime = {
  orderId: string;
  orderExternalId?: string;
  vehicleId?: string;
  vehiclePlate?: string;
  recipient: string;
  status: OrderStatus;
  patioHours: number;
  transportHours: number;
  isDelayed: boolean;
  hasUnplannedStop: boolean;
};

type FleetApiResponse = {
  vehicles: FleetVehicle[];
  orders: FleetOrder[];
};

const demoPositions: Record<string, { lat: number; lng: number }> = {
  "ABC-1234": { lat: -23.55052, lng: -46.633308 },
  "DEF-5678": { lat: -22.909938, lng: -43.2093727 },
  "GHI-9012": { lat: -25.428356, lng: -49.273251 },
};

function computeSlaHours(sla: SlaType): number {
  if (sla === "EXPRESSA") return 8;
  if (sla === "SAME_DAY") return 12;
  if (sla === "NEXT_DAY") return 24;
  return 36;
}

function computeLeadTimes(data: FleetApiResponse): LeadTime[] {
  const now = new Date();
  const vehiclesById = new Map<string, FleetVehicle>();
  data.vehicles.forEach((v) => vehiclesById.set(v.id, v));

  return data.orders.map((o) => {
    const emission = new Date(o.emissionDate);
    const totalHours = Math.max(0, (now.getTime() - emission.getTime()) / 36e5);

    let patioRatio = 0.4;
    let transportRatio = 0.6;
    if (o.status === "PREPARANDO") {
      patioRatio = 1;
      transportRatio = 0;
    }
    if (o.status === "ATRASADO") {
      patioRatio = 0.3;
      transportRatio = 0.7;
    }

    const patioHours = totalHours * patioRatio;
    const transportHours = totalHours * transportRatio;
    const slaHours = computeSlaHours(o.slaType);
    const isDelayed = o.status === "ATRASADO" || totalHours > slaHours;

    const vehicle = o.vehicleId ? vehiclesById.get(o.vehicleId) : undefined;

    return {
      orderId: o.id,
      orderExternalId: o.externalId ?? undefined,
      vehicleId: o.vehicleId ?? undefined,
      vehiclePlate: vehicle?.plate,
      recipient: o.recipient,
      status: o.status,
      patioHours,
      transportHours,
      isDelayed,
      hasUnplannedStop: o.status === "ATRASADO",
    };
  });
}

function FleetMap({ plate }: { plate?: string }) {
  const pos = plate && demoPositions[plate] ? demoPositions[plate] : { lat: -23.55052, lng: -46.633308 };
  const src = `https://www.google.com/maps?q=${pos.lat},${pos.lng}&z=11&output=embed`;
  return (
    <div className="w-full h-72 rounded-xl overflow-hidden border border-white/10">
      <iframe
        title="Mapa de veiculos"
        src={src}
        className="w-full h-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}


function LeadTimeBars({ patioHours, transportHours }: { patioHours: number; transportHours: number }) {
  const total = patioHours + transportHours || 1;
  const patioPercent = Math.min(100, (patioHours / total) * 100);
  const transportPercent = Math.min(100, (transportHours / total) * 100);
  return (
    <div className="mt-3 space-y-2">
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-gray-400">Lead Time Patios</span>
          <span className="font-mono">{patioHours.toFixed(1)}h</span>
        </div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full bg-yellow-400 transition-all duration-700"
            style={{ width: `${patioPercent}%` }}
          />
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-gray-400">Tempo de Transporte</span>
          <span className="font-mono">{transportHours.toFixed(1)}h</span>
        </div>
        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full bg-cyan-400 transition-all duration-700"
            style={{ width: `${transportPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function FleetPage() {
  const [data, setData] = useState<FleetApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVehiclePlate, setSelectedVehiclePlate] = useState<string | undefined>(undefined);
  const [dockConfig, setDockConfig] = useState<
    { opType: "Carga" | "Descarga"; leadTimeHours: number; box?: string; statusFila?: string }[]
  >([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/external/fleet-status", { cache: "no-store" });
        if (!res.ok) throw new Error("Falha ao carregar status da frota");
        const json = (await res.json()) as FleetApiResponse;
        if (!cancelled) {
          setData(json);
          if (json.vehicles.length > 0) {
            setSelectedVehiclePlate(json.vehicles[0].plate);
          }
          setError(null);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          const maybeErr = e as { name?: string } | null;
          const isAbort = !!maybeErr && maybeErr.name === "AbortError";
          if (!isAbort) {
            const msg = e instanceof Error ? e.message : "Erro ao carregar dados da frota";
            setError(msg);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    const interval = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("yard-limit-config") : null;
      if (raw) {
        setDockConfig(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const leadTimes = useMemo(() => {
    if (!data) return [];
    return computeLeadTimes(data);
  }, [data]);

  const criticalLeadTimes = leadTimes.filter((l) => l.isDelayed || l.hasUnplannedStop);

  return (
    <div className="p-6 space-y-8">
      <div className="mb-2">
        <h2 className="text-2xl font-bold mb-1">Frota</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Controle de abastecimento, motoristas, veículos e atrasos logísticos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Link
          href="/fleet/fuel"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Controle de Abastecimento</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Registre KM, litros e custo por km rodado.
          </p>
        </Link>

        <Link
          href="/fleet/drivers"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Cadastro de Motoristas</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            CPF, CNH e situacao de habilitacao.
          </p>
        </Link>

        <Link
          href="/fleet/vehicles"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Cadastro de Veiculos</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Placa, capacidade e odometro inicial.
          </p>
        </Link>

        <Link
          href="/fleet/vehicle-types"
          className="glass p-4 rounded-xl hover:border-cyan-400/60 border border-white/10 transition-colors"
        >
          <h2 className="font-semibold mb-1">Tipos de Veiculo</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Cadastre categorias de frota para uso no cadastro de veiculos.
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass rounded-xl p-5 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold">Lead Time Pátio vs Transporte</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Comparativo dinamico por pedido em rota / atrasado.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-yellow-400" /> Pátio
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-3 rounded-full bg-cyan-400" /> Transporte
              </span>
            </div>
          </div>

          {loading && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Carregando dados de lead time da frota...
            </p>
          )}
          {error && !loading && (
            <p className="text-sm text-red-400">
              {error}
            </p>
          )}
          {!loading && !error && leadTimes.length === 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Nenhum pedido em rota, preparando ou atrasado no momento.
            </p>
          )}

          {!loading && !error && leadTimes.length > 0 && (
            <div className="space-y-4">
              {leadTimes.map((lt) => {
                const isCritical = lt.isDelayed || lt.hasUnplannedStop;
                return (
                  <div
                    key={lt.orderId}
                    className={`p-4 rounded-xl border transition-colors ${
                      isCritical
                        ? "border-red-500/60 bg-red-500/5"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/20">
                            <Truck size={16} className="text-cyan-400" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold">
                              Pedido {lt.orderExternalId ?? lt.orderId.slice(0, 6)}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Destino: {lt.recipient}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Origem: Centro de Distribuicao
                            </p>
                            {lt.vehiclePlate && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Veiculo: {lt.vehiclePlate}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      {isCritical && (
                        <div className="group relative flex items-start gap-1 text-xs text-red-400">
                          <AlertTriangle size={14} className="mt-0.5" />
                          <span>Evento critico</span>
                          <div className="absolute left-0 top-5 hidden group-hover:block text-xs bg-black/80 text-white px-2 py-1 rounded">
                            Parada nao planejada ou gargalo na rota
                          </div>
                        </div>
                      )}
                    </div>

                    <LeadTimeBars patioHours={lt.patioHours} transportHours={lt.transportHours} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="glass rounded-xl p-5 border border-white/10">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Mapa da Frota</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Visualizacao em tempo quase real da posicao dos veiculos.
            </p>
          </div>

          <div className="mb-3">
            <label className="text-xs text-gray-400 mb-1 block">Selecionar veiculo</label>
            <select
              className="w-full text-sm rounded-lg bg-black/10 dark:bg-white/5 border border-white/15 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              value={selectedVehiclePlate ?? ""}
              onChange={(e) => setSelectedVehiclePlate(e.target.value || undefined)}
            >
              {data?.vehicles.map((v) => (
                <option key={v.id} value={v.plate}>
                  {v.plate} - {v.model}
                </option>
              ))}
            </select>
          </div>

          <FleetMap plate={selectedVehiclePlate} />
          <div id="map-container" className="hidden" />
          <div className="mt-4">
            <h4 className="text-sm font-semibold mb-2">Veiculos em viagem</h4>
            <ul className="text-xs space-y-1">
              {leadTimes
                .filter((l) => l.status === "EM_ROTA" && l.vehiclePlate)
                .map((l) => (
                  <li key={l.orderId}>
                    <button
                      className="underline text-cyan-400 hover:text-cyan-300"
                      onClick={() => setSelectedVehiclePlate(l.vehiclePlate)}
                    >
                      {l.vehiclePlate} - Pedido {l.orderExternalId ?? l.orderId.slice(0, 6)}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="glass rounded-xl p-4 border border-white/10">
        <h3 className="text-sm font-semibold mb-2">Controle de Docas</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {dockConfig.map((c, idx) => {
            const status =
              c.statusFila === "Parado"
                ? "bg-red-500/20 border-red-500/40"
                : c.statusFila === "Lento"
                ? "bg-yellow-500/20 border-yellow-500/40"
                : "bg-green-500/20 border-green-500/40";
            return (
              <div key={idx} className={`p-3 rounded-lg border ${status}`}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold">{c.box ?? `Box ${idx + 1}`}</span>
                  <span className="uppercase">{c.opType}</span>
                </div>
                <div className="text-[11px] text-gray-400">Lead time: {c.leadTimeHours}h</div>
              </div>
            );
          })}
          {dockConfig.length === 0 && (
            <div className="text-xs text-gray-500">Configure docas em Limite de Patio.</div>
          )}
        </div>
      </div>

      <div className="glass rounded-xl p-4 border border-white/10">
        <h3 className="text-sm font-semibold mb-2">Eventos criticos recentes</h3>
        {criticalLeadTimes.length === 0 && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Nenhum gargalo ou parada nao planejada detectado ate o momento.
          </p>
        )}
        {criticalLeadTimes.length > 0 && (
          <ul className="space-y-2 text-xs">
            {criticalLeadTimes.map((lt) => (
              <li key={lt.orderId} className="flex items-start gap-2">
                <AlertTriangle size={14} className="mt-0.5 text-red-400" />
                <span>
                  Pedido {lt.orderExternalId ?? lt.orderId.slice(0, 6)} para {lt.recipient} com{" "}
                  {lt.transportHours.toFixed(1)}h em transporte e status {lt.status}.
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
