 import { XMLParser } from "fast-xml-parser";
 
 export type ParsedXmlOrder = {
  accessKey?: string;
  freightValue?: number;
  weightKg?: number;
  recipient?: string;
  emissionDate?: string;
 };
 
 const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
 });
 
 export function parseXmlOrder(xml: string): ParsedXmlOrder {
  const data = parser.parse(xml);
  const nfe = data?.NFe || data?.nfeProc?.NFe;
  const cte = data?.CTe || data?.procCTe?.CTe;
  if (nfe) {
    const chNFe = data?.protNFe?.infProt?.chNFe || data?.nfeProc?.protNFe?.infProt?.chNFe;
    const ide = nfe?.infNFe?.ide;
    const dest = nfe?.infNFe?.dest;
    const transp = nfe?.infNFe?.transp;
    const vol = transp?.vol;
    const accessKey = chNFe || nfe?.infNFe?.["@Id"]?.replace("NFe", "");
    const freightValue = Number(transp?.vFrete ?? 0);
    const weightKg = Number(vol?.pesoB ?? vol?.pesoL ?? 0);
    const recipient = dest?.xNome;
    const emissionDate = ide?.dhEmi ?? ide?.dEmi;
    return { accessKey, freightValue, weightKg, recipient, emissionDate };
  }
  if (cte) {
    const infCte = cte?.infCte;
    const ide = infCte?.ide;
    const vPrest = infCte?.vPrest;
    const rem = infCte?.rem;
    const infCarga = infCte?.infCTeNorm?.infCarga;
    const accessKey = infCte?.["@Id"]?.replace("CTe", "");
    const freightValue = Number(vPrest?.vTPrest ?? 0);
    const weightKg = Number(infCarga?.qCarga ?? 0);
    const recipient = rem?.xNome;
    const emissionDate = ide?.dhEmi ?? ide?.dEmi;
    return { accessKey, freightValue, weightKg, recipient, emissionDate };
  }
  return {};
 }
