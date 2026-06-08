import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapMarker {
  id: number;
  name: string;
  lat: number;
  lng: number;
  type: "destination" | "attraction";
  description?: string;
}

interface DestinationMapProps {
  markers: MapMarker[];
  center?: { lat: number; lng: number };
  zoom?: number;
  onMarkerClick?: (marker: MapMarker) => void;
}

export default function DestinationMap({
  markers,
  center = { lat: 20, lng: 0 },
  zoom = 3,
  onMarkerClick,
}: DestinationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map
    const initMap = () => {
      const mapElement = mapRef.current;
      if (!mapElement) return;

      // Create a simple map container
      mapElement.innerHTML = `
        <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 18px; border-radius: 8px;">
          <div style="text-align: center;">
            <div style="font-size: 48px; margin-bottom: 16px;">🗺️</div>
            <div>交互式地图</div>
            <div style="font-size: 14px; margin-top: 8px; opacity: 0.8;">Google Maps 集成</div>
          </div>
        </div>
      `;

      setIsLoading(false);
    };

    initMap();
  }, []);

  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-elegant">
      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full bg-neutral-200 dark:bg-neutral-700" />

      {/* Markers List */}
      {markers.length > 0 && (
        <div className="absolute bottom-4 left-4 right-4 bg-white dark:bg-neutral-900 rounded-lg shadow-elegant p-4 max-h-48 overflow-y-auto">
          <h3 className="font-semibold mb-3 text-sm">地点列表</h3>
          <div className="space-y-2">
            {markers.map((marker) => (
              <button
                key={marker.id}
                onClick={() => onMarkerClick?.(marker)}
                className="w-full text-left p-2 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-elegant"
              >
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-1 text-blue-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{marker.name}</div>
                    {marker.description && (
                      <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                        {marker.description}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/10 flex items-center justify-center rounded-lg">
          <div className="bg-white dark:bg-neutral-900 px-6 py-3 rounded-lg shadow-lg">
            <div className="text-sm font-medium">加载地图中...</div>
          </div>
        </div>
      )}
    </div>
  );
}
