"use client";

import { useEffect, useMemo, useState } from "react";
import { GeoJSON, MapContainer, Marker, useMap } from "react-leaflet";
import type {
  Feature,
  FeatureCollection,
  GeoJsonObject,
  Geometry,
} from "geojson";
import type { DivIcon, Layer, PathOptions } from "leaflet";
import L from "leaflet";
import {
  buildDistrictSalesLookup,
  type DistrictSales,
} from "@/features/surgery/areaDistrictMap";
import type { AreaStat } from "@/features/surgery/surgery.types";
import {
  buildHeatColorScale,
  getHeatColorFromScale,
} from "@/features/surgery/surgery.utils";
import { MAP_EDGE_PADDING, MAP_HEIGHT, MAP_WIDTH } from "@/components/heatmap/heatmap.constants";
import "leaflet/dist/leaflet.css";

type ChhattisgarhMapProps = {
  areaStats: AreaStat[];
  financialYear: string;
};

type DistrictFeatureProperties = {
  district: string;
};

const MAP_BACKGROUND = "#cffbe7";

const NO_DATA_STYLE: PathOptions = {
  fillColor: "#e2e8f0",
  weight: 1,
  opacity: 1,
  color: "#94a3b8",
  fillOpacity: 0.65,
};

export function ChhattisgarhMap({
  areaStats,
  financialYear,
}: ChhattisgarhMapProps) {
  const [geoJson, setGeoJson] = useState<GeoJsonObject | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const districtSales = useMemo(
    () => buildDistrictSalesLookup(areaStats),
    [areaStats],
  );

  const heatColorScale = useMemo(() => {
    const salesValues = Array.from(districtSales.values()).map(
      (item) => item.totalSales,
    );
    return buildHeatColorScale(salesValues);
  }, [districtSales]);

  const heatScaleKey = useMemo(
    () => [...heatColorScale.keys()].join(","),
    [heatColorScale],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadGeoJson() {
      try {
        const response = await fetch("/data/chhattisgarh-districts.geojson");
        if (!response.ok) {
          throw new Error("Failed to load Chhattisgarh map data");
        }
        const data = (await response.json()) as GeoJsonObject;
        if (!cancelled) {
          setGeoJson(data);
          setLoadError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Failed to load map",
          );
        }
      }
    }

    loadGeoJson();

    return () => {
      cancelled = true;
    };
  }, []);

  const getDistrictStyle = (district: string): PathOptions => {
    const stat = districtSales.get(district);
    if (!stat) {
      return NO_DATA_STYLE;
    }

    return {
      fillColor: getHeatColorFromScale(stat.totalSales, heatColorScale),
      weight: 1.5,
      opacity: 1,
      color: "#334155",
      fillOpacity: 0.78,
    };
  };

  const handleEachFeature = (
    feature: Feature<Geometry, DistrictFeatureProperties> | undefined,
    layer: Layer,
  ) => {
    const district = feature?.properties?.district;
    if (!district) {
      return;
    }

    const stat = districtSales.get(district);
    const tooltip = stat
      ? `<strong>${district}</strong><br/>Total: ${stat.totalSales}<br/>THR: ${stat.thr} · TKR: ${stat.tkr}`
      : `<strong>${district}</strong><br/>No sales data`;

    layer.bindTooltip(tooltip, { sticky: true });

    layer.on({
      mouseover: (event) => {
        const target = event.target as L.Path;
        target.setStyle({
          weight: 2.5,
          fillOpacity: 0.92,
        });
        target.bringToFront();
      },
      mouseout: (event) => {
        const target = event.target as L.Path;
        target.setStyle(getDistrictStyle(district));
      },
    });
  };

  if (loadError) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl border border-rose-200 bg-rose-50"
        style={{ height: MAP_HEIGHT, width: MAP_WIDTH }}
      >
        <p className="text-sm text-rose-700">{loadError}</p>
      </div>
    );
  }

  if (!geoJson) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl border border-slate-200"
        style={{
          height: MAP_HEIGHT,
          width: MAP_WIDTH,
          background: MAP_BACKGROUND,
        }}
      >
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
          Loading Chhattisgarh map...
        </div>
      </div>
    );
  }

  return (
    <div
      className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 shadow-sm [&_.leaflet-container]:!bg-[#cffbe7]"
      style={{ height: MAP_HEIGHT, width: MAP_WIDTH, background: MAP_BACKGROUND }}
    >
      <MapContainer
        center={[21.5, 82.0]}
        zoom={7}
        zoomSnap={0.05}
        scrollWheelZoom={false}
        zoomControl={false}
        doubleClickZoom={false}
        touchZoom={false}
        boxZoom={false}
        keyboard={false}
        dragging={false}
        className="z-0"
        style={{ height: MAP_HEIGHT, width: MAP_WIDTH, background: MAP_BACKGROUND }}
        attributionControl={false}
      >
        <FitMapBounds geoJson={geoJson} />
        <GeoJSON
          key={`${financialYear}-${heatScaleKey}-${districtSales.size}`}
          data={geoJson}
          style={(feature) =>
            getDistrictStyle(
              (feature?.properties as DistrictFeatureProperties | undefined)
                ?.district ?? "",
            )
          }
          onEachFeature={handleEachFeature}
        />
        <DistrictNameLabels geoJson={geoJson} />
      </MapContainer>
    </div>
  );
}

type FitMapBoundsProps = {
  geoJson: GeoJsonObject;
};

function FitMapBounds({ geoJson }: FitMapBoundsProps) {
  const map = useMap();

  useEffect(() => {
    const layer = L.geoJSON(geoJson);
    const bounds = layer.getBounds();
    if (!bounds.isValid()) {
      return;
    }

    const fitMap = () => {
      map.invalidateSize();
      map.fitBounds(bounds, {
        padding: [MAP_EDGE_PADDING, MAP_EDGE_PADDING],
        maxZoom: 12,
      });
      map.panTo(bounds.getCenter(), { animate: false });
      const zoom = map.getZoom();
      map.setMinZoom(zoom);
      map.setMaxZoom(zoom);
    };

    fitMap();
    const frame = window.requestAnimationFrame(fitMap);

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [geoJson, map]);

  return null;
}

function formatDistrictLabel(district: string) {
  return district
    .replace(/^Dakshin Bastar /, "")
    .replace(/^Uttar Bastar /, "U. ")
    .replace("Janjgir Champa", "Janjgir-Champa")
    .replace("Bametara", "Bemetara");
}

function createDistrictNameIcon(label: string): DivIcon {
  return L.divIcon({
    html: `<span class="district-name-label-text">${label}</span>`,
    className: "district-name-marker",
    iconSize: [0, 0],
  });
}

type DistrictNameLabelsProps = {
  geoJson: GeoJsonObject;
};

function DistrictNameLabels({ geoJson }: DistrictNameLabelsProps) {
  const labels = useMemo(() => {
    if (geoJson.type !== "FeatureCollection") {
      return [];
    }

    return (geoJson as FeatureCollection).features
      .map((feature) => {
        const district = (feature.properties as DistrictFeatureProperties)
          ?.district;
        if (!district) {
          return null;
        }

        return {
          district,
          label: formatDistrictLabel(district),
          center: L.geoJSON(feature).getBounds().getCenter(),
        };
      })
      .filter(Boolean) as Array<{
      district: string;
      label: string;
      center: L.LatLng;
    }>;
  }, [geoJson]);

  return (
    <>
      {labels.map((item) => (
        <Marker
          key={item.district}
          position={item.center}
          icon={createDistrictNameIcon(item.label)}
          interactive={false}
        />
      ))}
    </>
  );
}

export type { DistrictSales };
