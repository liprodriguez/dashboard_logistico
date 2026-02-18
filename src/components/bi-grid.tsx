 "use client";
 
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";
import { geoMercator, geoPath } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
 
 type Props = {
   fuelSpend: number;
   maintenance: { plate: string; diff: number }[];
 };
 
const neon = {
  cyan: "var(--accent-cyan, #22d3ee)",
  magenta: "var(--accent-magenta, #e11d48)",
  amber: "var(--accent-amber, #f59e0b)",
  darkCard: "var(--card-deep, #0D0D0D)",
  bg: "var(--bg-deep, #050505)",
};
 
 export function BiGrid({ fuelSpend, maintenance }: Props) {
   const [fleetStatus, setFleetStatus] = useState<{ inRoute: number; stopped: number }>({ inRoute: 0, stopped: 0 });
   const [deliveriesRate, setDeliveriesRate] = useState<number>(98);
  const [wideFuel, setWideFuel] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("bi-wide-fuel") === "true";
  });
  const [wideRegions, setWideRegions] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("bi-wide-regions") === "true";
  });
 
   useEffect(() => {
     async function load() {
       try {
        const res = await fetch("/api/external/fleet-status", { cache: "no-store" });
         if (!res.ok) throw new Error();
        const json = (await res.json()) as {
          vehicles?: { id: string }[];
          orders?: { status: "EM_ROTA" | "PREPARANDO" | "ATRASADO" | "ENTREGUE" }[];
        };
        const inRoute = (json.orders ?? []).filter((o) => o.status === "EM_ROTA").length;
        const preparing = (json.orders ?? []).filter((o) => o.status === "PREPARANDO").length;
        const late = (json.orders ?? []).filter((o) => o.status === "ATRASADO").length;
        const delivered = (json.orders ?? []).filter((o) => o.status === "ENTREGUE").length;
         const total = inRoute + preparing + late + delivered;
         const onTime = Math.max(0, Math.min(100, Math.round(((delivered + inRoute + preparing) / Math.max(1, total)) * 100)));
         setDeliveriesRate(onTime);
        setFleetStatus({ inRoute, stopped: Math.max(0, (json.vehicles ?? []).length - inRoute) });
       } catch {}
     }
     load();
   }, []);
 
  const cpkData = useMemo(() => {
    const base = fuelSpend || 60000;
    return Array.from({ length: 6 }).map((_, i) => ({
      label: `R${i + 1}`,
      value: Math.round((base / 100000) * (0.8 + Math.random() * 0.6) * 100) / 100,
    }));
  }, [fuelSpend]);

  const percentVar = useMemo(() => {
    const last = cpkData[cpkData.length - 1]?.value ?? 1;
    const prev = cpkData[cpkData.length - 2]?.value ?? 1;
    if (!prev) return 0;
    return Math.round(((last - prev) / prev) * 100);
  }, [cpkData]);

  const avgCpk = useMemo(() => {
    if (!cpkData.length) return 0;
    const total = cpkData.reduce((sum, item) => sum + item.value, 0);
    return Math.round((total / cpkData.length) * 100) / 100;
  }, [cpkData]);

  const costPerDeliveryData = useMemo(() => {
    const base = fuelSpend || 60000;
    return Array.from({ length: 6 }).map((_, i) => ({
      label: `S${i + 1}`,
      value: Math.round((base / 120) * (0.85 + Math.random() * 0.3)),
    }));
  }, [fuelSpend]);

  const avgCostPerDelivery = useMemo(() => {
    if (!costPerDeliveryData.length) return 0;
    const total = costPerDeliveryData.reduce((sum, item) => sum + item.value, 0);
    return Math.round(total / costPerDeliveryData.length);
  }, [costPerDeliveryData]);

  const leadTimeData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => ({
      label: `D${i + 1}`,
      value: Math.round((1 + Math.random() * 1.4) * 10) / 10,
    }));
  }, []);

  const tankLevel = 72;
 
  const regions = [
    { name: "Sul", v: 28 },
    { name: "Sudeste", v: 42 },
    { name: "Centro-Oeste", v: 17 },
    { name: "Nordeste", v: 22 },
    { name: "Norte", v: 12 },
  ];

  const regionColors: Record<string, string> = {
    Sul: "#a855f7",
    "Sudeste": "#38bdf8",
    "Centro-Oeste": neon.amber,
    Nordeste: neon.magenta,
    Norte: neon.cyan,
  };

  const BR_STATES_URL =
    "https://raw.githubusercontent.com/deldersveld/topojson/master/countries/brazil/brazil-states.json";
  type Topology = { objects: Record<string, unknown> };
  type GeoFeature = { type: string; properties: { name: string }; geometry: unknown };
  const [geoFeatures, setGeoFeatures] = useState<GeoFeature[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function loadTopo() {
      try {
        const res = await fetch(BR_STATES_URL, { cache: "force-cache" });
        const topo = (await res.json()) as Topology & { objects: { states: Record<string, unknown> } };
        const coll = feature(topo as unknown as object, (topo.objects as unknown as { states: object }).states) as { type: string; features: GeoFeature[] };
        setGeoFeatures(coll.features);
        setReady(true);
      } catch {
        setReady(false);
      }
    }
    loadTopo();
  }, []);

  const stateToRegion: Record<string, string> = {
    Acre: "Norte",
    Amazonas: "Norte",
    Roraima: "Norte",
    Rondônia: "Norte",
    Pará: "Norte",
    Amapá: "Norte",
    Tocantins: "Norte",
    "Maranhão": "Nordeste",
    "Piauí": "Nordeste",
    "Ceará": "Nordeste",
    "Rio Grande do Norte": "Nordeste",
    "Paraíba": "Nordeste",
    "Pernambuco": "Nordeste",
    "Alagoas": "Nordeste",
    "Sergipe": "Nordeste",
    "Bahia": "Nordeste",
    "Mato Grosso": "Centro-Oeste",
    "Mato Grosso do Sul": "Centro-Oeste",
    "Goiás": "Centro-Oeste",
    "Distrito Federal": "Centro-Oeste",
    "São Paulo": "Sudeste",
    "Rio de Janeiro": "Sudeste",
    "Minas Gerais": "Sudeste",
    "Espírito Santo": "Sudeste",
    "Paraná": "Sul",
    "Santa Catarina": "Sul",
    "Rio Grande do Sul": "Sul",
  };

  function valueForState(name: string) {
    const region = stateToRegion[name];
    const r = regions.find((x) => x.name === region);
    return r?.v ?? 0;
  }

  function fillForValue(v: number) {
    const base = "var(--accent-cyan, #22d3ee)";
    const opacity = 0.25 + (v / 100) * 0.6;
    return { color: base, opacity };
  }
 
  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`rounded-2xl border border-white/10 p-5 ${wideFuel ? "xl:col-span-2" : ""}`}
        style={{ backgroundColor: neon.darkCard }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">CPK (Custo por Km)</p>
            <p className="text-3xl font-bold mt-1">
              R$ {avgCpk.toFixed(2)} <span className="text-sm text-gray-400">/ km</span>
            </p>
          </div>
          <span
            className={`px-2 py-1 rounded text-xs ${
              percentVar >= 0 ? "text-cyan-300" : "text-red-300"
            }`}
          >
            {percentVar >= 0 ? "+" : ""}
            {percentVar}%
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={() => {
              const next = !wideFuel;
              setWideFuel(next);
              window.localStorage.setItem("bi-wide-fuel", String(next));
            }}
            className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/15 border border-white/15"
          >
            {wideFuel ? "Reduzir" : "Expandir"}
          </button>
          <span className="text-[11px] text-gray-400">Indicador de Tanque</span>
        </div>
        <div className="mt-4 flex items-end gap-4">
          <div className="flex-1 h-28">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cpkData}>
                <XAxis dataKey="label" hide />
                <YAxis hide />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill={neon.cyan} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col items-center justify-end gap-2">
            <div className="relative w-10 h-28 rounded-full border border-cyan-400/70 bg-black/60 overflow-hidden">
              <div
                className="absolute inset-x-0 bottom-0"
                style={{
                  height: `${tankLevel}%`,
                  background: "linear-gradient(to top, #22d3ee, #a855f7)",
                }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(248,250,252,0.08),_transparent_60%)]" />
            </div>
            <span className="text-xs font-semibold text-cyan-300">{tankLevel}%</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-2xl border border-white/10 p-5"
        style={{ backgroundColor: neon.darkCard }}
      >
        <p className="text-sm text-gray-400">Custo por Entrega</p>
        <p className="text-2xl font-bold mt-1">
          R$ {avgCostPerDelivery.toFixed(2)} <span className="text-xs text-gray-400">/ entrega</span>
        </p>
        <div className="h-28 mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={costPerDeliveryData}>
              <XAxis dataKey="label" hide />
              <YAxis hide />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} fill={neon.magenta} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="rounded-2xl border border-white/10 p-5"
        style={{ backgroundColor: neon.darkCard }}
      >
        <p className="text-sm text-gray-400">Eficiência de Operação</p>
        <p className="text-3xl font-bold mt-1">{deliveriesRate}%</p>
        <div className="h-24 mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                { label: "Eficiência", value: deliveriesRate },
                { label: "Meta", value: 98 },
              ]}
            >
              <XAxis dataKey="label" hide />
              <YAxis hide />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} fill={neon.cyan} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
 
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className={`rounded-2xl border border-white/10 p-5 ${wideRegions ? "xl:col-span-2" : ""}`}
        style={{ backgroundColor: neon.darkCard }}
      >
        <p className="text-sm text-gray-400">Entregas por Região</p>
        <div className="mt-2">
          <button
            onClick={() => {
              const next = !wideRegions;
              setWideRegions(next);
              window.localStorage.setItem("bi-wide-regions", String(next));
            }}
            className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/15 border border-white/15"
          >
            {wideRegions ? "Reduzir" : "Expandir"}
          </button>
        </div>
        <div className="mt-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 min-h-[260px] rounded-xl overflow-hidden border border-cyan-500/30 bg-black">
            <svg viewBox="0 0 800 700" className="w-full h-[280px]">
              {ready &&
                (() => {
                  const projection = geoMercator().center([-54, -15]).scale(900).translate([400, 350]);
                  const path = geoPath(projection);
                  const beacons = [
                    { name: "São Paulo", coord: [-46.6333, -23.5505] },
                    { name: "Rio de Janeiro", coord: [-43.1964, -22.9083] },
                    { name: "Brasília", coord: [-47.8825, -15.7942] },
                    { name: "Salvador", coord: [-38.5014, -12.973] },
                    { name: "Manaus", coord: [-60.0217, -3.119] },
                    { name: "Porto Alegre", coord: [-51.23, -30.033] },
                  ];
                  return (
                    <>
                      <defs>
                        <radialGradient id="br-mesh" cx="50%" cy="0%" r="100%">
                          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.24" />
                          <stop offset="40%" stopColor="#0f172a" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#020617" stopOpacity="1" />
                        </radialGradient>
                      </defs>
                      <rect x="0" y="0" width="800" height="700" fill="url(#br-mesh)" />
                      {geoFeatures.map((geo: GeoFeature, idx: number) => {
                        const name = geo.properties.name;
                        const v = valueForState(name);
                        const f = fillForValue(v);
                        const d = path(geo as unknown as GeoPermissibleObjects) ?? "";
                        return (
                          <path
                            key={`${name}-${idx}`}
                            d={d}
                            fill={f.color}
                            fillOpacity={f.opacity}
                            stroke="rgba(148,163,184,0.7)"
                            strokeWidth={0.8}
                            aria-label={`${name}: ${v}%`}
                            title={`${name}: ${v}%`}
                          />
                        );
                      })}
                      {beacons.map((b) => {
                        const projected = projection(b.coord as [number, number]);
                        if (!projected) return null;
                        const [x, y] = projected;
                        return (
                          <g key={b.name}>
                            <circle
                              cx={x}
                              cy={y}
                              r={7}
                              fill="none"
                              stroke={neon.magenta}
                              className="animate-ping opacity-70"
                            />
                            <circle cx={x} cy={y} r={3.5} fill={neon.magenta} stroke="#f472b6" strokeWidth={1} />
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
            </svg>
          </div>
          <div className="w-full md:w-56 space-y-3">
            <div>
              <p className="text-xs text-gray-400">Intensidade de Entregas</p>
              <div className="h-2 w-full rounded bg-white/10 mt-2 relative overflow-hidden">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(34,211,238,0.25) 0%, rgba(34,211,238,0.7) 50%, rgba(236,72,153,0.8) 100%)",
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1">
                <span>Baixa</span>
                <span>Média</span>
                <span>Alta</span>
              </div>
            </div>
            <div className="space-y-2">
              {regions.map((r) => {
                const color = regionColors[r.name] ?? neon.cyan;
                return (
                  <div key={r.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                      <span>{r.name}</span>
                    </div>
                    <span className="font-semibold">{r.v}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
 
       <motion.div
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.4, delay: 0.2 }}
         className="rounded-2xl border border-white/10 p-5 col-span-1 xl:col-span-2"
         style={{ backgroundColor: neon.darkCard }}
       >
         <div className="grid grid-cols-2 gap-4">
           <div className="rounded-full w-32 h-32 border-2 border-white/10 flex flex-col items-center justify-center mx-auto">
             <span className="text-xs text-gray-400">Veículos em Rota</span>
             <span className="text-3xl font-bold text-cyan-300">{fleetStatus.inRoute}</span>
           </div>
           <div className="rounded-full w-32 h-32 border-2 border-white/10 flex flex-col items-center justify-center mx-auto">
             <span className="text-xs text-gray-400">Parados/Oficina</span>
             <span className="text-3xl font-bold text-red-300">{fleetStatus.stopped}</span>
           </div>
         </div>
       </motion.div>
 
       <motion.div
         initial={{ opacity: 0, y: 10 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.4, delay: 0.25 }}
         className="rounded-2xl border border-amber-500/40 p-5"
         style={{ backgroundColor: neon.darkCard, boxShadow: "0 0 20px #f59e0b22" }}
       >
         <div className="animate-pulse">
           <p className="text-sm text-amber-300">Alerta de Manutenção</p>
         </div>
         <div className="mt-2 space-y-1">
           {maintenance.length === 0 && <p className="text-xs text-gray-500">Nenhum veículo acima de 10.000km.</p>}
           {maintenance.map((m) => (
             <div key={m.plate} className="flex items-center justify-between text-sm">
               <span className="font-mono">{m.plate}</span>
               <span className="text-amber-400">+{Math.floor(m.diff).toLocaleString("pt-BR")} km</span>
             </div>
           ))}
         </div>
       </motion.div>
     </div>
   );
 }
