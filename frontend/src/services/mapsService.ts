import type { LatLng, RouteData } from './types'

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string | undefined

const toKilometers = (meters: number): number => Number((meters / 1000).toFixed(2))
const toMinutes = (seconds: number): number => Number((seconds / 60).toFixed(1))

async function geocodeAddressMapbox(address: string, token: string): Promise<LatLng> {
  const endpoint = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json`)
  endpoint.searchParams.set('access_token', token)
  endpoint.searchParams.set('limit', '1')

  const response = await fetch(endpoint)
  if (!response.ok) {
    throw new Error('Unable to geocode location with Mapbox')
  }

  const data = await response.json()
  if (!data.features?.length) {
    throw new Error('Location not found')
  }

  const [lng, lat] = data.features[0].center
  return { lat, lng }
}

async function getRouteDataMapbox(pickupAddress: string, dropAddress: string, token: string): Promise<RouteData> {
  const [origin, destination] = await Promise.all([
    geocodeAddressMapbox(pickupAddress, token),
    geocodeAddressMapbox(dropAddress, token),
  ])

  const endpoint = new URL(
    `https://api.mapbox.com/directions/v5/mapbox/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}`,
  )
  endpoint.searchParams.set('access_token', token)
  endpoint.searchParams.set('alternatives', 'false')
  endpoint.searchParams.set('geometries', 'geojson')
  endpoint.searchParams.set('overview', 'full')

  const response = await fetch(endpoint)
  if (!response.ok) {
    throw new Error('Unable to fetch route with Mapbox')
  }

  const data = await response.json()
  if (!data.routes?.length) {
    throw new Error('No route available for this trip')
  }

  const route = data.routes[0]
  const points = route.geometry.coordinates.map(([lng, lat]: [number, number]) => ({ lat, lng }))
  return {
    distanceKm: toKilometers(route.distance),
    durationMin: toMinutes(route.duration),
    points,
  }
}

export async function getRouteData(pickupAddress: string, dropAddress: string): Promise<RouteData> {
  if (!MAPBOX_ACCESS_TOKEN) {
    const mockPoints: LatLng[] = [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.9729, lng: 77.6032 },
      { lat: 12.9786, lng: 77.6111 },
      { lat: 12.985, lng: 77.6245 },
    ]
    return { distanceKm: 7.6, durationMin: 21, points: mockPoints }
  }
  return getRouteDataMapbox(pickupAddress, dropAddress, MAPBOX_ACCESS_TOKEN)
}
