import type { MasterDataDocument } from "@/lib/master-data.types";

export const sampleMasterData: MasterDataDocument = {
  key: "default",
  financialYears: [
    { code: "FY25-26", label: "2025-2026" },
    { code: "FY26-27", label: "2026-2027" },
  ],
  quarters: ["Q1", "Q2", "Q3", "Q4"],
  surgeryTypes: ["TKR", "THR"],
  areas: [{ name: "Raipur", location: "Raipur, Chhattisgarh" }],
  surgeons: ["Dr Pritam Agrawal"],
  hospitals: ["Apollo Hospital", "--"],
  distributors: ["Universal Pharmacy"],
  managers: ["Shashank", "--"],
  assistedBy: ["Meril"],
  brands: ["Destiknee-PS", "Bipoler Latitude"],
  products: Array.from({ length: 10 }, (_, index) => ({
    slot: `Product ${index + 1}`,
    entries:
      index === 0
        ? [{ value: "Shell --" }, { value: "Shell 46" }]
        : [{ value: "--" }],
  })),
};
