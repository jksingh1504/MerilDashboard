export type SalesEntryRecord = {
  id: string;
  surgeryDate: string;
  month?: string;
  quarter?: string;
  financialYear?: string;
  surgeon: string;
  hospital: string;
  surgeryType: "TKR" | "THR";
  area: string;
  assistedBy?: string;
  distributor?: string;
  manager: string;
  brand?: string;
  products: string[];
};

export type SalesEntryPayload = {
  surgeryDate: string;
  surgeryType: "TKR" | "THR";
  area: string;
  surgeon?: string;
  hospital?: string;
  assistedBy?: string;
  distributor?: string;
  manager?: string;
  brand?: string;
  products: string[];
};

export type SalesEntryResponse = {
  success: boolean;
  record: SalesEntryRecord;
  message: string;
};
