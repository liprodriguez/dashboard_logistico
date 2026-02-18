import { prisma } from "@/lib/prisma";
import { FullscreenToggle } from "@/components/fullscreen-toggle";
import { DashboardHeaderActions } from "@/components/dashboard-header-actions";
import { BiGrid } from "@/components/bi-grid";
import { sampleOrders } from "@/lib/sample-data";

async function getFuelSpendCurrentMonth() {
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const logs = await prisma.fuelLog.findMany({
      where: { date: { gte: start } },
    });
    return logs.reduce((acc, log) => acc + Number(log.totalValue ?? 0), 0);
  } catch {
    return 0;
  }
}

async function getTopSuppliers() {
  try {
    const invoices = await prisma.nfeInvoice.findMany({
      include: { supplier: true },
    });
    const totals = new Map<string, { name: string; total: number }>();
    invoices.forEach((inv) => {
      const key = inv.supplierId;
      const prev = totals.get(key) ?? { name: inv.supplier.name, total: 0 };
      prev.total += Number(inv.totalValue ?? 0);
      totals.set(key, prev);
    });
    return Array.from(totals.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  } catch {
    return [];
  }
}

async function getMaintenanceAlerts() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: { fuelLogs: { orderBy: { odometerKm: "desc" }, take: 1 } },
    });
    return vehicles
      .map((v) => {
        const lastKm = v.fuelLogs[0]?.odometerKm
          ? Number(v.fuelLogs[0].odometerKm)
          : 0;
        const initialKm = Number(v.initialOdometer ?? 0);
        const diff = lastKm - initialKm;
        const needsMaintenance = diff >= 10000;
        return { plate: v.plate, diff, needsMaintenance };
      })
      .filter((v) => v.needsMaintenance);
  } catch {
    return [];
  }
}

type OrderStatus = "RECEBIDO" | "PREPARANDO" | "EM_ROTA" | "ENTREGUE" | "ATRASADO";
const steps: OrderStatus[] = ["RECEBIDO", "PREPARANDO", "EM_ROTA", "ENTREGUE"];
import { Barcode, Truck, MapPin } from "lucide-react";

function StatusStepper({ status }: { status: OrderStatus }) {
  const isLate = status === "ATRASADO";
  const effectiveStatus = isLate ? ("EM_ROTA" as OrderStatus) : status;
  const currentIndex = steps.indexOf(effectiveStatus);
  const percent = currentIndex <= 0 ? 0 : (currentIndex / (steps.length - 1)) * 100;
  const step0Active = currentIndex >= 0;
  const step1Active = currentIndex >= 1;
  const step2Active = currentIndex >= 2;
  const step3Active = currentIndex >= 3;
  return (
    <div className="mt-5">
      <div className="relative">
        <div className="absolute left-0 right-0 h-1 bg-cyan-900/60 top-1/2 -translate-y-1/2 rounded-full" />
        <div
          className={`absolute left-0 h-1 rounded-full ${
            isLate ? "bg-rose-500 shadow-[0_0_22px_rgba(244,63,94,0.85)]" : "bg-cyan-400 shadow-[0_0_22px_rgba(34,211,238,0.9)]"
          }`}
          style={{ width: `${percent}%` }}
        />
        <div className="relative flex items-center justify-between">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
              step0Active
                ? "border-cyan-400/80 bg-cyan-500/20 shadow-[0_0_22px_rgba(34,211,238,0.95)]"
                : "border-white/15 bg-white/5"
            }`}
          >
            <div className="relative flex items-center justify-center">
              {step0Active && (
                <span className="absolute inset-0 rounded-full bg-cyan-400/40 blur-md" />
              )}
              <Barcode
                size={18}
                className={
                  step0Active
                    ? "text-cyan-50 drop-shadow-[0_0_14px_rgba(34,211,238,0.95)]"
                    : "text-slate-400"
                }
              />
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
              step1Active
                ? "border-cyan-400/80 bg-cyan-500/20 shadow-[0_0_24px_rgba(34,211,238,0.95)]"
                : "border-white/15 bg-white/5"
            }`}
          >
            <div className="relative flex items-center justify-center">
              {step1Active && (
                <span className="absolute inset-0 rounded-full bg-cyan-400/40 blur-md" />
              )}
              <Truck
                size={18}
                className={
                  step1Active
                    ? "text-cyan-50 drop-shadow-[0_0_16px_rgba(34,211,238,0.95)]"
                    : "text-slate-400"
                }
              />
              {step1Active && (
                <span className="absolute -right-3 top-1.5 w-3 h-0.5 bg-cyan-300 animate-pulse rounded-full shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
              )}
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
              step2Active
                ? "border-fuchsia-400/80 bg-fuchsia-500/20 shadow-[0_0_24px_rgba(232,121,249,0.95)]"
                : "border-white/15 bg-white/5"
            }`}
          >
            <div className="relative flex items-center justify-center">
              {step2Active && (
                <span className="absolute inset-0 rounded-full bg-fuchsia-400/40 blur-md" />
              )}
              <span
                className={
                  step2Active
                    ? "text-lg text-fuchsia-100 drop-shadow-[0_0_18px_rgba(232,121,249,0.95)]"
                    : "text-lg text-slate-400"
                }
              >
                🚚
              </span>
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${
              step3Active
                ? "border-emerald-400/80 bg-emerald-500/25 shadow-[0_0_26px_rgba(16,185,129,0.98)]"
                : "border-white/15 bg-white/5"
            }`}
          >
            <div className="relative flex items-center justify-center">
              {step3Active && (
                <span className="absolute inset-0 rounded-full bg-emerald-400/45 blur-md" />
              )}
              <MapPin
                size={18}
                className={
                  step3Active
                    ? "text-emerald-50 drop-shadow-[0_0_20px_rgba(16,185,129,0.98)]"
                    : "text-slate-400"
                }
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] text-cyan-200/70 uppercase tracking-[0.16em]">
        <span>Recebido</span>
        <span>Em Rota</span>
        <span>Saiu p/ Entrega</span>
        <span>Entregue</span>
      </div>
    </div>
  );
}

export default async function Home({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  const [fuelSpend, topSuppliers, maintenance] = await Promise.all([
    getFuelSpendCurrentMonth(),
    getTopSuppliers(),
    getMaintenanceAlerts(),
  ]);
  const q = typeof searchParams?.q === "string" ? searchParams?.q : "";
  const status = typeof searchParams?.status === "string" ? (searchParams?.status as OrderStatus) : undefined;
  let orders:
    | {
        id: string;
        externalId?: string | null;
        recipient: string;
        status: OrderStatus;
      }[] = [];
  try {
    orders = await prisma.order.findMany({
      where: {
        AND: [
          status ? { status } : {},
          q
            ? {
                OR: [
                  { externalId: { contains: q } },
                  { recipient: { contains: q } },
                  { id: { contains: q } },
                ],
              }
            : {},
        ],
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    orders = sampleOrders
      .filter((o) => (status ? o.status === status : true))
      .filter(
        (o) =>
          !q ||
          (o.externalId ?? "").toLowerCase().includes(q.toLowerCase()) ||
          o.recipient.toLowerCase().includes(q.toLowerCase()) ||
          o.id.toLowerCase().includes(q.toLowerCase())
      )
      .slice(0, 50);
  }
  const ordersInRoute = orders.filter((o) => o.status === "EM_ROTA").length;
  const ordersLate = orders.filter((o) => o.status === "ATRASADO").length;
  const ordersDelivered = orders.filter((o) => o.status === "ENTREGUE").length;
  const ordersPreparing = orders.filter((o) => o.status === "PREPARANDO").length;

  return (
    <div className="min-h-screen bg-black text-slate-100 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 opacity-70 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_60%),radial-gradient(circle_at_bottom,_rgba(236,72,153,0.18),_transparent_60%)]" />
      <main className="relative max-w-7xl mx-auto p-6 space-y-8">
        <div className="relative rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-fuchsia-500/10 to-transparent px-6 py-5 backdrop-blur-2xl overflow-hidden">
          <div className="absolute -inset-px rounded-3xl opacity-60 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.4),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.4),_transparent_55%)] pointer-events-none" />
          <div className="relative flex items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-cyan-300/80">Command Center</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                Painel de Operações Logísticas
              </h2>
              <p className="mt-2 text-sm text-slate-300/90">
                CPK, custo por entrega, eficiência de operação e lead time.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <FullscreenToggle />
              <DashboardHeaderActions />
            </div>
          </div>
        </div>

        <BiGrid fuelSpend={fuelSpend} maintenance={maintenance} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="relative rounded-2xl border border-cyan-500/20 bg-black/70 backdrop-blur-2xl p-6 overflow-hidden">
            <div className="absolute inset-0 opacity-50 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_55%)] pointer-events-none" />
            <div className="relative">
              <h3 className="text-sm font-semibold tracking-tight">Top 5 Fornecedores por Volume</h3>
              <p className="text-xs text-slate-400 mt-1">
                Priorize negociações com maior impacto no custo por entrega.
              </p>
              <div className="mt-4 space-y-3">
                {topSuppliers.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Nenhuma NF-e importada ainda.
                  </p>
                )}
                {topSuppliers.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="text-cyan-300">
                      R$ {s.total.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl border border-fuchsia-500/25 bg-black/70 backdrop-blur-2xl p-6 overflow-hidden">
            <div className="absolute inset-0 opacity-50 bg-[radial-gradient(circle_at_bottom,_rgba(236,72,153,0.18),_transparent_55%)] pointer-events-none" />
            <div className="relative">
              <h3 className="text-sm font-semibold tracking-tight">Veículos Próximos de Manutenção</h3>
              <p className="text-xs text-slate-400 mt-1">
                Alerta para frotas acima de 10.000 km rodados.
              </p>
              <div className="mt-4 space-y-3">
                {maintenance.length === 0 && (
                  <p className="text-sm text-slate-500">
                    Nenhum veículo atingiu o intervalo de manutenção.
                  </p>
                )}
                {maintenance.map((v) => (
                  <div
                    key={v.plate}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="font-mono text-fuchsia-200">{v.plate}</span>
                    <span className="text-amber-400">
                      +{Math.floor(v.diff).toLocaleString("pt-BR")} km
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl border border-cyan-500/20 bg-black/80 backdrop-blur-2xl p-6 overflow-hidden">
          <div className="absolute -inset-px opacity-50 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.22),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(236,72,153,0.16),_transparent_55%)] pointer-events-none" />
          <div className="relative flex flex-col gap-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">Tracking de Veículos</h3>
                <p className="text-xs text-cyan-200/80 mt-1 uppercase tracking-[0.18em]">
                  Recebido • Em Rota • Saiu para Entrega • Entregue
                </p>
              </div>
              <div className="flex flex-col items-stretch gap-3 md:flex-row md:items-center">
                <div className="relative">
                  <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-cyan-500/70 via-fuchsia-500/60 to-cyan-500/70 opacity-60 blur-md animate-pulse" />
                  <div className="relative flex items-center gap-2 rounded-2xl bg-black/70 border border-cyan-500/50 px-3 py-2">
                    <input
                      name="tracker"
                      placeholder="Conectar Rastreador (Device ID)"
                      className="bg-transparent text-xs placeholder:text-cyan-500/60 focus:outline-none flex-1"
                    />
                    <button className="text-[11px] px-3 py-1 rounded-lg bg-cyan-500 text-black font-semibold hover:bg-cyan-400">
                      Conectar
                    </button>
                  </div>
                </div>
                <div className="hidden md:block">
                  <FullscreenToggle />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="px-2 py-1 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/40">
                  Preparando {ordersPreparing}
                </span>
                <span className="px-2 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/40">
                  Em Rota {ordersInRoute}
                </span>
                <span className="px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                  Entregues {ordersDelivered}
                </span>
                <span className="px-2 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/40">
                  Atrasados {ordersLate}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <form className="flex flex-1 items-center gap-2" method="GET">
                  <input
                    name="q"
                    defaultValue={q}
                    placeholder="Buscar por pedido, cliente ou ID externo..."
                    className="flex-1 text-sm rounded-xl bg-black/60 border border-white/10 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-400/80"
                  />
                  <select
                    name="status"
                    defaultValue={status ?? ""}
                    className="text-sm rounded-xl bg-black/60 border border-white/10 px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-400/80"
                  >
                    <option value="">Todos</option>
                    <option value="RECEBIDO">Recebido</option>
                    <option value="PREPARANDO">Preparando</option>
                    <option value="EM_ROTA">Em Rota</option>
                    <option value="ENTREGUE">Entregue</option>
                    <option value="ATRASADO">Atrasado</option>
                  </select>
                  <button className="px-3 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 text-sm font-semibold">
                    Filtrar
                  </button>
                </form>
              </div>
            </div>

            {orders.length === 0 && (
              <p className="text-sm text-slate-500">
                Nenhum pedido encontrado para o filtro.
              </p>
            )}
            <div className="space-y-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-2xl border border-white/10 bg-gradient-to-r from-white/5 via-black/60 to-white/5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold">
                        Pedido {o.externalId ?? o.id.slice(0, 6)}
                      </p>
                      <p className="text-xs text-slate-400">
                        Destino: {o.recipient}
                      </p>
                      <p className="text-xs text-slate-400">
                        Status: {o.status}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] px-2 py-1 rounded-full border ${
                        o.status === "ATRASADO"
                          ? "bg-rose-500/20 text-rose-200 border-rose-400/60"
                          : "bg-sky-500/15 text-sky-200 border-sky-400/60"
                      }`}
                    >
                      {o.status === "ATRASADO" ? "Crítico" : "Normal"}
                    </span>
                  </div>
                  <StatusStepper status={o.status as OrderStatus} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
