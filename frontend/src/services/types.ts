export type LatLng = {
  lat: number
  lng: number
}

export type RouteData = {
  distanceKm: number
  durationMin: number
  points: LatLng[]
}

export type PredictPayload = {
  Trip_Distance_km: number
  Time_of_Day: string
  Day_of_Week: string
  Passenger_Count: number
  Traffic_Conditions: string
  Weather: string
  Trip_Duration_Minutes: number
}
