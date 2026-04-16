import { useMemo, useState } from 'react'
import { BookingForm } from '../components/BookingForm'
import { MapVisualizationPane } from '../components/MapVisualizationPane'
import { RideOptions } from '../components/RideOptions'
import type { RideOptionId } from '../components/RideOptions'
import { predictFare } from '../services/fareService'
import { getRouteData } from '../services/mapsService'
import type { LatLng } from '../services/types'

function getCurrentDayLabel() {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date())
}

type ThemeMode = 'light' | 'dark'

export function RideBookingPage() {
  const [pickup, setPickup] = useState('MG Road, Bengaluru')
  const [drop, setDrop] = useState('Koramangala, Bengaluru')
  const [passengerCount, setPassengerCount] = useState(1)
  const [timeOfDay, setTimeOfDay] = useState('Evening')
  const [dayOfWeek, setDayOfWeek] = useState(getCurrentDayLabel())
  const [traffic, setTraffic] = useState('High')
  const [weather, setWeather] = useState('Clear')
  const [routePoints, setRoutePoints] = useState<LatLng[]>([])
  const [distanceKm, setDistanceKm] = useState<number | null>(null)
  const [durationMin, setDurationMin] = useState<number | null>(null)
  const [baseFare, setBaseFare] = useState<number | null>(null)
  const [selectedRide, setSelectedRide] = useState<RideOptionId>('auto')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [themeMode, setThemeMode] = useState<ThemeMode>('light')

  const selectedMultiplier = useMemo(() => {
    if (selectedRide === 'bike') return 0.8
    if (selectedRide === 'cab') return 1.5
    return 1
  }, [selectedRide])

  const totalFare = baseFare === null ? null : Number((baseFare * selectedMultiplier).toFixed(2))

  const handlePredict = async () => {
    if (!pickup.trim() || !drop.trim()) {
      setErrorMessage('Pickup and drop locations are required.')
      return
    }

    setLoading(true)
    setErrorMessage('')

    try {
      const route = await getRouteData(pickup, drop)
      setRoutePoints(route.points)
      setDistanceKm(route.distanceKm)
      setDurationMin(route.durationMin)

      const prediction = await predictFare({
        Trip_Distance_km: route.distanceKm,
        Time_of_Day: timeOfDay,
        Day_of_Week: dayOfWeek,
        Passenger_Count: passengerCount,
        Traffic_Conditions: traffic,
        Weather: weather,
        Trip_Duration_Minutes: route.durationMin,
      })

      setBaseFare(prediction)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to predict fare.'
      setErrorMessage(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={`app-shell ${themeMode}`}>
      <div className="bg-gradient" />
      <header className="topbar glass">
        <h1>RideFare 3D</h1>
        <button className="mode-toggle" onClick={() => setThemeMode(themeMode === 'light' ? 'dark' : 'light')}>
          {themeMode === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
      </header>

      <section className="content-grid">
        <div className="left-column">
          <BookingForm
            pickup={pickup}
            drop={drop}
            passengerCount={passengerCount}
            timeOfDay={timeOfDay}
            dayOfWeek={dayOfWeek}
            traffic={traffic}
            weather={weather}
            loading={loading}
            onPickupChange={setPickup}
            onDropChange={setDrop}
            onPassengerCountChange={setPassengerCount}
            onTimeOfDayChange={setTimeOfDay}
            onDayOfWeekChange={setDayOfWeek}
            onTrafficChange={setTraffic}
            onWeatherChange={setWeather}
            onSubmit={handlePredict}
          />

          <div className="panel glass stats-panel">
            <div>
              <span>Distance</span>
              <strong>{distanceKm === null ? '--' : `${distanceKm} km`}</strong>
            </div>
            <div>
              <span>Duration</span>
              <strong>{durationMin === null ? '--' : `${durationMin} min`}</strong>
            </div>
            <div>
              <span>Estimated Fare</span>
              <strong>{totalFare === null ? '--' : `₹${totalFare}`}</strong>
            </div>
          </div>

          {loading && <div className="loading-pulse glass">Calculating best route and fare...</div>}
          {errorMessage ? <div className="error-box glass">{errorMessage}</div> : null}
        </div>

        <div className="right-column">
          <MapVisualizationPane points={routePoints} themeMode={themeMode} />
          <RideOptions selectedOption={selectedRide} baseFare={baseFare} onSelect={setSelectedRide} />
        </div>
      </section>
    </main>
  )
}
