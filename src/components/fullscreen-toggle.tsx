 "use client";
 
 import { Expand, Minimize } from "lucide-react";
 import { useEffect, useState } from "react";
 
 export function FullscreenToggle() {
   const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
     if (typeof window === "undefined") return false;
     return window.localStorage.getItem("dashboard-fullscreen") === "true";
   });
 
   useEffect(() => {
     function onStorage(e: StorageEvent) {
       if (e.key === "dashboard-fullscreen") {
         setIsFullscreen(e.newValue === "true");
       }
     }
     window.addEventListener("storage", onStorage);
     return () => window.removeEventListener("storage", onStorage);
   }, []);
 
   function toggleFullscreen() {
     const next = !isFullscreen;
     setIsFullscreen(next);
     window.localStorage.setItem("dashboard-fullscreen", String(next));
     window.dispatchEvent(new Event("dashboard-fullscreen-toggle"));
   }
 
   return (
     <button
       onClick={toggleFullscreen}
       className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 text-sm hover:bg-white/20 transition"
       aria-label="Tela Cheia"
     >
       {isFullscreen ? <Minimize size={16} /> : <Expand size={16} />}
       <span>{isFullscreen ? "Sair Tela Cheia" : "Tela Cheia"}</span>
     </button>
   );
 }
