 "use client";
 
 import { useState } from "react";
 import { parseXmlOrder } from "@/lib/xml";
 
 export function UploadXml() {
  const [parsed, setParsed] = useState<ReturnType<typeof parseXmlOrder> | null>(null);
  const [error, setError] = useState<string | null>(null);
 
  return (
    <div className="inline-flex items-center gap-3">
      <input
        type="file"
        accept=".xml"
        onChange={async (e) => {
          try {
            setError(null);
            const file = e.target.files?.[0];
            if (!file) return;
            const text = await file.text();
            const data = parseXmlOrder(text);
            setParsed(data);
          } catch {
            setError("Falha ao processar XML");
          }
        }}
        className="text-sm"
      />
      {parsed && (
        <div className="glass rounded-xl px-3 py-2 text-sm">
          <span className="font-medium">XML parse:</span>{" "}
          <span>Chave {parsed.accessKey ?? "-"} | Frete R$ {parsed.freightValue ?? 0} | Peso {parsed.weightKg ?? 0}kg</span>
        </div>
      )}
      {error && <div className="text-red-500 text-sm">{error}</div>}
    </div>
  );
 }
