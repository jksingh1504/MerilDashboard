import type { AreaStat } from "@/features/surgery/surgery.types";

/** Maps API `area` labels to GeoJSON `district` property names. */
export const AREA_TO_DISTRICT: Record<string, string> = {
  "Ambikapur-Surguja": "Surguja",
  "Baikunthpur-Koriya": "Koriya",
  Balod: "Balod",
  "Baloda Bazar": "Baloda Bazar",
  Balrampur: "Balrampur",
  Bemetara: "Bametara",
  Bijapur: "Bijapur",
  Bilaspur: "Bilaspur",
  Dantewada: "Dakshin Bastar Dantewada",
  Dhamtari: "Dhamtari",
  "Durg-Bhilai": "Durg",
  Gariaband: "Gariaband",
  // Newer district not present in GeoJSON — roll up to parent Bilaspur polygon.
  "Gaurella-Pendra-Marwahi": "Bilaspur",
  "Jagdalpur-Bastar": "Bastar",
  "Janjgir-Champa": "Janjgir Champa",
  Jashpur: "Jashpur",
  Kanker: "Uttar Bastar Kanker",
  "Kawardha-Kabirdham": "Kabeerdham",
  "Khairagarh-Chhuikhadan-Gandai": "Rajnandgaon",
  Kondagaon: "Kondagaon",
  Korba: "Korba",
  "Mahasamund-Arang": "Mahasamund",
  // Newer district not present in GeoJSON — roll up to parent Koriya polygon.
  "Manendragarh-Chirmiri-Bharatpur": "Koriya",
  // Exact master-data spelling includes a space after the second hyphen.
  "Mohla-Manpur- Ambagarh Chowki": "Rajnandgaon",
  Mungeli: "Mungeli",
  Narayanpur: "Narayanpur",
  Raigarh: "Raigarh",
  Raipur: "Raipur",
  Rajnandgaon: "Rajnandgaon",
  // Newer district not present in GeoJSON — roll up to parent Janjgir Champa polygon.
  Sakti: "Janjgir Champa",
  "Sarangarh-Bilaigarh": "Raigarh",
  Sukma: "Sukma",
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
