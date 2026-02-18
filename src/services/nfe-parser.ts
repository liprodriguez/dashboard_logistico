import { XMLParser } from "fast-xml-parser";

export type NfeItemParsed = {
  supplierCode: string;
  description: string;
  quantity: number;
  unitValue: number;
  totalValue: number;
};

export type NfeDupParsed = {
  number?: string;
  dueDate: string;
  nominalValue: number;
};

export type NfeParsed = {
  accessKey: string;
  supplier: {
    name: string;
    cnpj: string;
    ie?: string;
  };
  issueDate: string;
  totalValue: number;
  items: NfeItemParsed[];
  duplicates: NfeDupParsed[];
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
});

export function parseNfe(xml: string): NfeParsed {
  const data = parser.parse(xml);
  const nfe = data?.nfeProc?.NFe ?? data?.NFe;
  if (!nfe) {
    throw new Error("Arquivo XML nao parece ser uma NF-e valida");
  }
  const infNFe = nfe.infNFe ?? nfe.infNFeSupl ?? nfe.infNFe?.[0];
  if (!infNFe) {
    throw new Error("Estrutura infNFe nao encontrada");
  }
  const ide = infNFe.ide;
  const emit = infNFe.emit;
  const total = infNFe.total?.ICMSTot;
  const cobr = infNFe.cobr;

  const accessKey =
    data?.protNFe?.infProt?.chNFe ??
    data?.nfeProc?.protNFe?.infProt?.chNFe ??
    (infNFe["@Id"] ? String(infNFe["@Id"]).replace("NFe", "") : "");

  if (!accessKey || accessKey.length !== 44) {
    throw new Error("Chave de acesso invalida");
  }

  const supplier = {
    name: emit?.xNome ?? "",
    cnpj: emit?.CNPJ ?? "",
    ie: emit?.IE,
  };
  if (!supplier.cnpj) {
    throw new Error("CNPJ do fornecedor nao encontrado");
  }

  const issueDate = ide?.dhEmi ?? ide?.dEmi;
  const totalValue = Number(total?.vNF ?? 0);

  const det = Array.isArray(infNFe.det) ? infNFe.det : [infNFe.det].filter(Boolean);
  type ProdDet = {
    prod?: {
      cProd?: string;
      xProd?: string;
      qCom?: number | string;
      vProd?: number | string;
      vUnCom?: number | string;
    };
  };
  const items: NfeItemParsed[] = det.map((d: ProdDet) => {
    const prod = d?.prod;
    const qCom = Number(prod?.qCom ?? 0);
    const vProd = Number(prod?.vProd ?? 0);
    const vUnCom = qCom > 0 ? vProd / qCom : Number(prod?.vUnCom ?? 0);
    return {
      supplierCode: String(prod?.cProd ?? ""),
      description: String(prod?.xProd ?? ""),
      quantity: qCom,
      unitValue: vUnCom,
      totalValue: vProd,
    };
  });

  const dupsRaw = cobr?.dup
    ? Array.isArray(cobr.dup)
      ? cobr.dup
      : [cobr.dup]
    : [];
  type DupRaw = { nDup?: string; dVenc?: string; vDup?: number | string };
  const duplicates: NfeDupParsed[] = dupsRaw.map((d: DupRaw) => ({
    number: d.nDup,
    dueDate: d.dVenc ?? "",
    nominalValue: Number(d.vDup ?? 0),
  }));

  return {
    accessKey,
    supplier,
    issueDate,
    totalValue,
    items,
    duplicates,
  };
}
