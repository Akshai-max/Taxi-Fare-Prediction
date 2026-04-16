import { useEffect, useRef } from 'react'
import mapboxgl, { type LngLatBoundsLike } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { LatLng } from '../services/types'

type ThemeMode = 'light' | 'dark'

type MapVisualizationPaneProps = {
  points: LatLng[]
  themeMode: ThemeMode
}

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string | undefined
const ROUTE_SOURCE_ID = 'trip-route'
const ROUTE_LAYER_ID = 'trip-route-layer'

const DEFAULT_CENTER: [number, number] = [77.5946, 12.9716]

function createRouteGeoJson(points: LatLng[]) {
  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        properties: {},
        geometry: {
          type: 'LineString' as const,
          coordinates: points.map((point) => [point.lng, point.lat]),
        },
      },
    ],
  }
}

export function MapVisualizationPane({ points, themeMode }: MapVisualizationPaneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !MAPBOX_ACCESS_TOKEN) return

    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: themeMode === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11',
      center: DEFAULT_CENTER,
      zoom: 11,
      attributionControl: false,
      cooperativeGestures: true,
    })

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')
    mapRef.current = map

    return () => {
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [themeMode])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const nextStyle = themeMode === 'dark' ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11'
    map.setStyle(nextStyle)
  }, [themeMode])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const syncRoute = () => {
      try {
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []

      if (!points.length) {
        map.flyTo({ center: DEFAULT_CENTER, zoom: 11, essential: true })
        return
      }

      const geoJson = createRouteGeoJson(points)
      const source = map.getSource(ROUTE_SOURCE_ID) as mapboxgl.GeoJSONSource | undefined
      if (source) {
        source.setData(geoJson)
      } else {
        if (!map.getSource(ROUTE_SOURCE_ID)) {
          map.addSource(ROUTE_SOURCE_ID, { type: 'geojson', data: geoJson })
        }
        if (!map.getLayer(ROUTE_LAYER_ID)) {
          map.addLayer({
            id: ROUTE_LAYER_ID,
            type: 'line',
            source: ROUTE_SOURCE_ID,
            paint: {
              'line-color': '#03AED2',
              'line-width': 6,
              'line-opacity': 0.88,
            },
            layout: {
              'line-cap': 'round',
              'line-join': 'round',
            },
          })
        }
      }

      const pickup = points[0]
      const drop = points[points.length - 1]
      markersRef.current = [
        new mapboxgl.Marker({ color: '#F45B26' }).setLngLat([pickup.lng, pickup.lat]).addTo(map),
        new mapboxgl.Marker({ color: '#D12052' }).setLngLat([drop.lng, drop.lat]).addTo(map),
      ]

      const bounds = points.reduce<mapboxgl.LngLatBounds>(
        (acc, point) => acc.extend([point.lng, point.lat]),
        new mapboxgl.LngLatBounds([points[0].lng, points[0].lat], [points[0].lng, points[0].lat]),
      )

      map.fitBounds(bounds as LngLatBoundsLike, { padding: 70, duration: 850, essential: true })
      } catch (error) {
        console.error('Map route sync failed:', error)
      }
    }

    if (!map.isStyleLoaded()) {
      map.once('idle', syncRoute)
      return
    }
    syncRoute()
  }, [points, themeMode])

  return (
    <div className="relative h-full min-h-[340px] overflow-hidden rounded-xl">
      <div ref={containerRef} className="h-full min-h-[340px] w-full md:min-h-[440px]" />
      {!MAPBOX_ACCESS_TOKEN ? (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#03AED2]/30 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 dark:bg-[#121A2A] dark:text-slate-200">
          Add `VITE_MAPBOX_ACCESS_TOKEN` to show live map.
        </div>
      ) : null}
    </div>
  )
}
