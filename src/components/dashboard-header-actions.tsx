 "use client";
 
 import { useEffect, useState } from "react";
 import { Plus, PencilLine, X } from "lucide-react";
 
 type Vehicle = { id: string; plate: string; model: string; active: boolean };
 type Driver = { id: string; name: string; active: boolean };
 type Order = { id: string; externalId?: string | null; recipient: string; status: string };
 
 function Modal({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: React.ReactNode; title: string }) {
   if (!open) return null;
   return (
     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
       <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
       <div className="relative w-full max-w-3xl glass rounded-2xl border border-white/15 p-6">
         <div className="flex items-center justify-between mb-4">
           <h3 className="text-lg font-semibold">{title}</h3>
           <button onClick={onClose} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition">
             <X size={16} />
           </button>
         </div>
         {children}
       </div>
     </div>
   );
 }
 
 export function DashboardHeaderActions() {
   const [openCreate, setOpenCreate] = useState(false);
   const [openEdit, setOpenEdit] = useState(false);
 
   const [vehicles, setVehicles] = useState<Vehicle[]>([]);
   const [drivers, setDrivers] = useState<Driver[]>([]);
   const [orders, setOrders] = useState<Order[]>([]);
 
   const [createType, setCreateType] = useState<"vehicle" | "driver" | "order">("vehicle");
   const [form, setForm] = useState<Record<string, string>>({});
 
   useEffect(() => {
     async function load() {
       try {
        const [v, d, o] = await Promise.all([
          fetch("/api/v1/vehicles").then(async (r) => (await r.json()) as Vehicle[]),
          fetch("/api/v1/drivers").then(async (r) => (await r.json()) as Driver[]),
          fetch("/api/v1/orders").then(async (r) => (await r.json()) as Order[]),
        ]);
         setVehicles(v);
         setDrivers(d);
         setOrders(o);
       } catch {}
     }
     load();
   }, []);
 
   async function submitCreate() {
     const body = { ...form };
     const url =
       createType === "vehicle"
         ? "/api/v1/vehicles"
         : createType === "driver"
         ? "/api/v1/drivers"
         : "/api/v1/orders";
     const res = await fetch(url, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify(body),
     });
     if (res.ok) {
       setOpenCreate(false);
       setForm({});
     }
   }
 
   async function toggleActive(type: "vehicle" | "driver", id: string, active: boolean) {
     const url =
       type === "vehicle"
         ? `/api/v1/vehicles/${id}/status`
         : `/api/v1/drivers/${id}/status`;
     await fetch(url, {
       method: "PATCH",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ active }),
     });
   }
 
   async function updateOrderStatus(id: string, status: string) {
     await fetch(`/api/v1/orders/${id}/status`, {
       method: "PATCH",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ status }),
     });
   }
 
   return (
     <div className="flex items-center gap-2">
       <button
         onClick={() => setOpenCreate(true)}
         className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-sm transition"
       >
         <Plus size={16} />
         <span>Cadastrar Novo</span>
       </button>
       <button
         onClick={() => setOpenEdit(true)}
         className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-sm transition"
       >
         <PencilLine size={16} />
         <span>Editar Cadastros</span>
       </button>
 
       <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Cadastrar Novo">
         <div className="flex items-center gap-2 mb-4">
           <select
             value={createType}
             onChange={(e) => setCreateType(e.target.value as "vehicle" | "driver" | "order")}
             className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
           >
             <option value="vehicle">Veículo</option>
             <option value="driver">Motorista</option>
             <option value="order">Pedido</option>
           </select>
         </div>
         {createType === "vehicle" && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <input
               placeholder="Placa"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.plate ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, plate: e.target.value.toUpperCase() }))}
             />
             <input
               placeholder="Modelo"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.model ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
             />
           </div>
         )}
         {createType === "driver" && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <input
               placeholder="Nome"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.name ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
             />
             <input
               placeholder="CNH"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.cnhNumber ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, cnhNumber: e.target.value }))}
             />
           </div>
         )}
         {createType === "order" && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             <input
               placeholder="ID Externo"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.externalId ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, externalId: e.target.value }))}
             />
             <input
               placeholder="Destinatário"
               className="bg-white/10 border border-white/20 rounded-xl px-3 py-2"
               value={form.recipient ?? ""}
               onChange={(e) => setForm((f) => ({ ...f, recipient: e.target.value }))}
             />
           </div>
         )}
         <div className="mt-4 flex justify-end">
           <button
             onClick={submitCreate}
             className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition"
           >
             Salvar
           </button>
         </div>
       </Modal>
 
       <Modal open={openEdit} onClose={() => setOpenEdit(false)} title="Editar Cadastros">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div>
             <h4 className="text-sm font-semibold mb-2">Veículos</h4>
             <div className="space-y-2">
               {vehicles.map((v) => (
                 <div key={v.id} className="flex items-center justify-between text-sm">
                   <span className="font-mono">{v.plate}</span>
                   <button
                     onClick={() => toggleActive("vehicle", v.id, !v.active)}
                     className={`px-2 py-1 rounded text-xs ${
                       v.active ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"
                     }`}
                   >
                     {v.active ? "Inativar" : "Ativar"}
                   </button>
                 </div>
               ))}
             </div>
           </div>
           <div>
             <h4 className="text-sm font-semibold mb-2">Motoristas</h4>
             <div className="space-y-2">
               {drivers.map((d) => (
                 <div key={d.id} className="flex items-center justify-between text-sm">
                   <span>{d.name}</span>
                   <button
                     onClick={() => toggleActive("driver", d.id, !d.active)}
                     className={`px-2 py-1 rounded text-xs ${
                       d.active ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"
                     }`}
                   >
                     {d.active ? "Inativar" : "Ativar"}
                   </button>
                 </div>
               ))}
             </div>
           </div>
           <div>
             <h4 className="text-sm font-semibold mb-2">Pedidos</h4>
             <div className="space-y-2">
               {orders.map((o) => (
                 <div key={o.id} className="flex items-center justify-between text-sm">
                   <span>{o.externalId ?? o.id.slice(0, 6)}</span>
                   <select
                     defaultValue={o.status}
                     onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                     className="bg-white/10 border border-white/20 rounded px-2 py-1 text-xs"
                   >
                     <option value="RECEBIDO">Recebido</option>
                     <option value="PREPARANDO">Preparando</option>
                     <option value="EM_ROTA">Em Rota</option>
                     <option value="ENTREGUE">Entregue</option>
                     <option value="ATRASADO">Atrasado</option>
                   </select>
                 </div>
               ))}
             </div>
           </div>
         </div>
       </Modal>
     </div>
   );
 }
