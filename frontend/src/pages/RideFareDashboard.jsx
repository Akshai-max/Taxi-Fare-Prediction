import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from '../components/Header'
import { Footer } from '../components/Footer'
import { Sidebar } from '../components/Sidebar'
import { MapView } from '../components/MapView'
import { RideCard } from '../components/RideCard'
import { FareDisplay } from '../components/FareDisplay'
import { predictFare } from '../services/fareService'
import { getRouteData } from '../services/mapsService'

const rideOptions = [
  { id: 'bike', title: 'Bike', etaMin: 3, multiplier: 0.8 },
  { id: 'auto', title: 'Auto', etaMin: 5, multiplier: 1 },
  { id: 'cab', title: 'Cab', etaMin: 7, multiplier: 1.5 },
]

function getCurrentDayLabel() {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date())
}

function toFiniteNumber(value) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function RideFareDashboard() {
  const [darkMode, setDarkMode] = useState(false)
  const [form, setForm] = useState({
    pickup: 'MG Road, Bengaluru',
    drop: 'Koramangala, Bengaluru',
    passengerCount: 1,
    timeOfDay: 'Evening',
    dayOfWeek: getCurrentDayLabel(),
    traffic: 'High',
    weather: 'Clear',
  })
  const [selectedRide, setSelectedRide] = useState('auto')
  const [routePoints, setRoutePoints] = useState([])
  const [distanceKm, setDistanceKm] = useState(null)
  const [durationMin, setDurationMin] = useState(null)
  const [baseFare, setBaseFare] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const firstLoad = useRef(true)

  const isFormValid = form.pickup.trim().length > 2 && form.drop.trim().length > 2 && form.passengerCount >= 1

  const selectedMultiplier = useMemo(() => {
    const selected = rideOptions.find((option) => option.id === selectedRide)
    return selected ? selected.multiplier : 1
  }, [selectedRide])

  const totalFare = baseFare === null ? null : toFiniteNumber((baseFare * selectedMultiplier).toFixed(1))

  const handlePredict = async () => {
    if (!isFormValid) return
    setLoading(true)
    setErrorMessage('')

    try {
      const route = await getRouteData(form.pickup, form.drop)
      setRoutePoints(route.points)
      const safeDistance = toFiniteNumber(route.distanceKm)
      const safeDuration = toFiniteNumber(route.durationMin)

      if (safeDistance === null || safeDuration === null) {
        throw new Error('Route data is invalid. Please try again.')
      }

      setDistanceKm(safeDistance)
      setDurationMin(safeDuration)

      const fare = await predictFare({
        Trip_Distance_km: route.distanceKm,
        Time_of_Day: form.timeOfDay,
        Day_of_Week: form.dayOfWeek,
        Passenger_Count: form.passengerCount,
        Traffic_Conditions: form.traffic,
        Weather: form.weather,
        Trip_Duration_Minutes: route.durationMin,
      })
      const safeFare = toFiniteNumber(fare)
      if (safeFare === null) {
        throw new Error('Fare prediction returned invalid data.')
      }
      setBaseFare(safeFare)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch fare.'
      setErrorMessage(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (firstLoad.current) {
        firstLoad.current = false
        return
      }
      if (isFormValid) {
        handlePredict()
      }
    }, 700)
    return () => clearTimeout(timer)
  }, [form.pickup, form.drop, form.passengerCount, form.timeOfDay, form.dayOfWeek, form.traffic, form.weather, isFormValid])

  return (
    <div className={darkMode ? 'dark' : ''}>
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="min-h-screen bg-gradient-to-br from-[#03AED2]/20 via-white to-[#F8DE22]/15 p-3 text-slate-900 transition-colors dark:from-[#0A0F1C] dark:via-[#0A0F1C] dark:to-[#121A2A] dark:text-slate-100 md:p-5"
      >
        <div className="mx-auto max-w-[1400px]">
          <Header darkMode={darkMode} onToggleTheme={() => setDarkMode((prev) => !prev)} />

          <section className="grid gap-4 lg:grid-cols-[360px_1fr]">
            <Sidebar
              form={form}
              loading={loading}
              disabled={!isFormValid}
              onChange={(field, value) => setForm((prev) => ({ ...prev, [field]: value }))}
              onSubmit={handlePredict}
            />

            <div className="grid gap-4">
              <MapView points={routePoints} darkMode={darkMode} loading={loading} />

              <div className="grid gap-3 md:grid-cols-3">
                {rideOptions.map((option) => {
                  const computedFare = baseFare === null ? null : toFiniteNumber((baseFare * option.multiplier).toFixed(1))
                  const optionFare = computedFare === null ? '--' : `₹${computedFare}`
                  return (
                    <RideCard
                      key={option.id}
                      option={option}
                      selected={selectedRide === option.id}
                      price={optionFare}
                      onSelect={setSelectedRide}
                    />
                  )
                })}
              </div>
            </div>
          </section>

          <div className="mt-4">
            <FareDisplay distanceKm={distanceKm} durationMin={durationMin} totalFare={totalFare} />
          </div>

          <AnimatePresence>
            {loading ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="glass-card premium-shadow mt-3 rounded-xl border-l-4 border-[#F45B26] px-4 py-3 text-sm"
              >
                Fetching route and dynamic pricing...
              </motion.div>
            ) : null}
          </AnimatePresence>

          <AnimatePresence>
            {errorMessage ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="glass-card premium-shadow mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#D12052]/45 bg-[#D12052]/12 px-4 py-3 text-sm"
              >
                <span className="text-[#D12052] dark:text-[#F45B26]">{errorMessage}</span>
                <button
                  onClick={handlePredict}
                  className="ripple rounded-lg bg-[#D12052] px-3 py-1.5 text-xs font-semibold text-white transition hover:scale-105 active:scale-95"
                >
                  Retry
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <Footer />
        </div>
      </motion.main>
    </div>
  )
}
