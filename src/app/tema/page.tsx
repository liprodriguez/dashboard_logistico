 "use client";
 
 import { useEffect, useState } from "react";
 
 type Palette = {
   bg: string;
   card: string;
   cyan: string;
   magenta: string;
   amber: string;
 };
 
 const KEY = "theme-palette";
 
 export default function ThemePage() {
   const [palette, setPalette] = useState<Palette>(() => {
     if (typeof window === "undefined") {
       return { bg: "#050505", card: "#0D0D0D", cyan: "#22d3ee", magenta: "#e11d48", amber: "#f59e0b" };
     }
     const raw = window.localStorage.getItem(KEY);
     if (raw) return JSON.parse(raw);
     return { bg: "#050505", card: "#0D0D0D", cyan: "#22d3ee", magenta: "#e11d48", amber: "#f59e0b" };
   });
   const [message, setMessage] = useState<string | null>(null);
 
  function applyPalette(p: Palette) {
     const root = document.documentElement;
     root.style.setProperty("--bg-deep", p.bg);
     root.style.setProperty("--card-deep", p.card);
     root.style.setProperty("--accent-cyan", p.cyan);
     root.style.setProperty("--accent-magenta", p.magenta);
     root.style.setProperty("--accent-amber", p.amber);
     document.body.style.backgroundColor = p.bg;
   }
 
  useEffect(() => {
    applyPalette(palette);
  }, [palette]);
 
   function save() {
     window.localStorage.setItem(KEY, JSON.stringify(palette));
     applyPalette(palette);
     setMessage("Tema atualizado");
     setTimeout(() => setMessage(null), 1500);
   }
 
   return (
     <div className="p-6">
       <div className="mb-4">
         <h1 className="text-2xl font-bold">Tema</h1>
         <p className="text-sm text-gray-500 dark:text-gray-400">Edite a paleta de cores do sistema.</p>
       </div>
 
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         <div className="glass p-4 rounded-xl border border-white/10">
           <h3 className="text-sm font-semibold mb-3">Cores</h3>
           <div className="space-y-3">
             <div className="flex items-center gap-3">
               <label className="w-40 text-sm">Fundo</label>
               <input type="color" value={palette.bg} onChange={(e) => setPalette((p) => ({ ...p, bg: e.target.value }))} />
             </div>
             <div className="flex items-center gap-3">
               <label className="w-40 text-sm">Card</label>
               <input type="color" value={palette.card} onChange={(e) => setPalette((p) => ({ ...p, card: e.target.value }))} />
             </div>
             <div className="flex items-center gap-3">
               <label className="w-40 text-sm">Ciano</label>
               <input type="color" value={palette.cyan} onChange={(e) => setPalette((p) => ({ ...p, cyan: e.target.value }))} />
             </div>
             <div className="flex items-center gap-3">
               <label className="w-40 text-sm">Magenta</label>
               <input type="color" value={palette.magenta} onChange={(e) => setPalette((p) => ({ ...p, magenta: e.target.value }))} />
             </div>
             <div className="flex items-center gap-3">
               <label className="w-40 text-sm">Âmbar</label>
               <input type="color" value={palette.amber} onChange={(e) => setPalette((p) => ({ ...p, amber: e.target.value }))} />
             </div>
           </div>
           <div className="mt-4">
             <button onClick={save} className="px-4 py-2 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400">
               Salvar
             </button>
             {message && <span className="ml-3 text-sm">{message}</span>}
           </div>
         </div>
 
         <div className="rounded-xl p-4 border border-white/10" style={{ backgroundColor: "var(--card-deep, #0D0D0D)" }}>
           <h3 className="text-sm font-semibold mb-3">Pré-visualização</h3>
           <div className="grid grid-cols-3 gap-3">
             <div className="h-20 rounded-xl" style={{ backgroundColor: "var(--accent-cyan, #22d3ee)" }} />
             <div className="h-20 rounded-xl" style={{ backgroundColor: "var(--accent-magenta, #e11d48)" }} />
             <div className="h-20 rounded-xl" style={{ backgroundColor: "var(--accent-amber, #f59e0b)" }} />
           </div>
         </div>
       </div>
     </div>
   );
 }
