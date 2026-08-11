import type { AreaStat } from "@/features/surgery/surgery.types";

/** Maps API `area` labels to GeoJSON `district` property names. */
export const AREA_TO_DISTRICT: Record<string, string> = {
  "Ambikapur-Surguja": "Surguja",
  "Baloda Bazar": "Baloda Bazar",
  Bemetara: "Bametara",
  Bilaspur: "Bilaspur",
  Dantewada: "Dakshin Bastar Dantewada",
  Dhamtari: "Dhamtari",
  "Durg-Bhilai": "Durg",
  Gariaband: "Gariaband",
  "Jagdalpur-Bastar": "Bastar",
  "Janjgir-Champa": "Janjgir Champa",
  Jashpur: "Jashpur",
  "Kawardha-Kabirdham": "Kabeerdham",
  "Khairagarh-Chhuikhadan-Gandai": "Rajnandgaon",
  Korba: "Korba",
  "Mahasamund-Arang": "Mahasamund",
  Mungeli: "Mungeli",
  Raigarh: "Raigarh",
  Raipur: "Raipur",
  Rajnandgaon: "Rajnandgaon",
  "Sarangarh-Bilaigarh": "Raigarh",
  Surajpur: "Surajpur",
};

export const OUT_OF_STATE_AREAS = new Set(["Gondia", "Nuapada", "Shahdol"]);

export type DistrictSales = {
  district: string;
  areas: string[];
  thr: number;
  tkr: number;
  totalSales: number;
};

export function buildDistrictSalesLookup(areaStats: AreaStat[]) {
  const lookup = new Map<string, DistrictSales>();

  for (const item of areaStats) {
    if (OUT_OF_STATE_AREAS.has(item.area)) {
      continue;
    }

    const district = AREA_TO_DISTRICT[item.area];
    if (!district) {
      continue;
    }

    const existing = lookup.get(district);
    if (existing) {
      existing.areas.push(item.area);
      existing.thr += item.thr;
      existing.tkr += item.tkr;
      existing.totalSales += item.totalSales;
      continue;
    }

    lookup.set(district, {
      district,
      areas: [item.area],
      thr: item.thr,
      tkr: item.tkr,
      totalSales: item.totalSales,
    });
  }

  return lookup;
}

export function getUnmappedAreas(areaStats: AreaStat[]) {
  return areaStats.filter(
    (item) =>
      !OUT_OF_STATE_AREAS.has(item.area) && !AREA_TO_DISTRICT[item.area],
  );
}

export function getOutOfStateAreas(areaStats: AreaStat[]) {
  return areaStats.filter((item) => OUT_OF_STATE_AREAS.has(item.area));
}
