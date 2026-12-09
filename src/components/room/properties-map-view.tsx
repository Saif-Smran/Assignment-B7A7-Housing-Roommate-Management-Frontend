"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, Bed, MapPin } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import type { PropertyDetails } from "@/interfaces";
import {
  BANGLADESH_DEFAULT_CENTER,
  getPropertyCoordinates,
} from "@/lib/bangladesh-coords";

interface MappedProperty {
  property: PropertyDetails;
  lat: number;
  lng: number;
  matchedArea: string;
  minRent: number | null;
  availableCount: number;
}

function formatPinRent(rent: number | null): string {
  if (!rent || rent <= 0) return "View";
  if (rent >= 1000) {
    const k = rent / 1000;
    return `৳${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `৳${rent}`;
}

function createPricePinIcon(label: string, isActive: boolean) {
  return L.divIcon({
    className: "urbanmatch-price-pin",
    html: `<div style="display:inline-flex;align-items:center;justify-content:center;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 6px 18px rgba(15,23,42,0.28);border:2px solid ${
      isActive ? "#ffffff" : "rgba(255,255,255,0.85)"
    };background:${
      isActive ? "#4f46e5" : "#0f172a"
    };color:#ffffff;transform:${isActive ? "scale(1.1)" : "scale(1)"};transition:all 150ms ease;">${label}</div>`,
    iconSize: [64, 28],
    iconAnchor: [32, 14],
    popupAnchor: [0, -16],
  });
}

function FitBoundsHelper({ points }: { points: [number, number][] }) {
  const map = useMap();

  React.useEffect(() => {
    if (points.length === 0) {
      map.setView(
        [BANGLADESH_DEFAULT_CENTER.lat, BANGLADESH_DEFAULT_CENTER.lng],
        11,
      );
      return;
    }
    if (points.length === 1) {
      map.setView(points[0], 14);
      return;
    }
    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 });
  }, [map, points]);

  return null;
}

export default function PropertiesMapView({
  properties,
  hoveredPropertyId,
  onHoverProperty,
}: {
  properties: PropertyDetails[];
  hoveredPropertyId?: string | null;
  onHoverProperty?: (id: string | null) => void;
}) {
  const mapped = React.useMemo<MappedProperty[]>(() => {
    return properties.map((property) => {
      const coords = getPropertyCoordinates({
        id: property.id,
        city: property.city,
        address: property.address,
        state: property.state,
      });
      const availableRooms =
        property.rooms?.filter((room) => room.isAvailable) ?? [];
      const candidateRooms =
        availableRooms.length > 0 ? availableRooms : (property.rooms ?? []);
      const rents = candidateRooms
        .map((room) => room.rentAmount)
        .filter((rent) => typeof rent === "number" && rent > 0);
      const minRent = rents.length > 0 ? Math.min(...rents) : null;

      return {
        property,
        lat: coords.lat,
        lng: coords.lng,
        matchedArea: coords.matchedArea,
        minRent,
        availableCount: availableRooms.length,
      };
    });
  }, [properties]);

  const points = React.useMemo<[number, number][]>(
    () => mapped.map((item) => [item.lat, item.lng]),
    [mapped],
  );

  return (
    <div className="relative h-[480px] lg:h-[640px] w-full overflow-hidden rounded-2xl border border-border/80 bg-muted/30 shadow-sm z-0">
      <MapContainer
        center={[BANGLADESH_DEFAULT_CENTER.lat, BANGLADESH_DEFAULT_CENTER.lng]}
        zoom={12}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBoundsHelper points={points} />
        {mapped.map((item) => {
          const isActive = hoveredPropertyId === item.property.id;
          const icon = createPricePinIcon(
            formatPinRent(item.minRent),
            isActive,
          );
          const primaryImage =
            item.property.images?.find((img) => img.isPrimary)?.url ||
            item.property.images?.[0]?.url;

          return (
            <Marker
              key={item.property.id}
              position={[item.lat, item.lng]}
              icon={icon}
              eventHandlers={{
                mouseover: () => onHoverProperty?.(item.property.id),
                mouseout: () => onHoverProperty?.(null),
              }}
            >
              <Popup>
                <div className="w-56 space-y-2 p-0.5">
                  {primaryImage && (
                    <img
                      src={primaryImage}
                      alt={item.property.title}
                      className="h-24 w-full rounded-lg object-cover"
                    />
                  )}
                  <div className="space-y-1">
                    <p className="font-heading text-xs font-bold text-slate-900 line-clamp-1">
                      {item.property.title}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-slate-600 line-clamp-1">
                      <MapPin className="h-3 w-3 text-indigo-600 shrink-0" />
                      {item.property.address}, {item.property.city}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-bold text-indigo-600">
                        {item.minRent
                          ? `৳${item.minRent.toLocaleString()}/mo`
                          : "View Pricing"}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                        <Bed className="h-3 w-3" />
                        {item.availableCount} avail.
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/properties/${item.property.id}`}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                  >
                    View Property
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
