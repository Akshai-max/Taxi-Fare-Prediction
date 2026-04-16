type BookingFormProps = {
  pickup: string
  drop: string
  passengerCount: number
  timeOfDay: string
  dayOfWeek: string
  traffic: string
  weather: string
  loading: boolean
  onPickupChange: (value: string) => void
  onDropChange: (value: string) => void
  onPassengerCountChange: (value: number) => void
  onTimeOfDayChange: (value: string) => void
  onDayOfWeekChange: (value: string) => void
  onTrafficChange: (value: string) => void
  onWeatherChange: (value: string) => void
  onSubmit: () => void
}

export function BookingForm({
  pickup,
  drop,
  passengerCount,
  timeOfDay,
  dayOfWeek,
  traffic,
  weather,
  loading,
  onPickupChange,
  onDropChange,
  onPassengerCountChange,
  onTimeOfDayChange,
  onDayOfWeekChange,
  onTrafficChange,
  onWeatherChange,
  onSubmit,
}: BookingFormProps) {
  return (
    <div className="panel glass">
      <h2>Book a Ride</h2>
      <div className="form-grid">
        <input value={pickup} onChange={(e) => onPickupChange(e.target.value)} placeholder="Pickup location" />
        <input value={drop} onChange={(e) => onDropChange(e.target.value)} placeholder="Drop location" />
        <select value={timeOfDay} onChange={(e) => onTimeOfDayChange(e.target.value)}>
          <option>Morning</option>
          <option>Afternoon</option>
          <option>Evening</option>
          <option>Night</option>
        </select>
        <select value={dayOfWeek} onChange={(e) => onDayOfWeekChange(e.target.value)}>
          <option>Monday</option>
          <option>Tuesday</option>
          <option>Wednesday</option>
          <option>Thursday</option>
          <option>Friday</option>
          <option>Saturday</option>
          <option>Sunday</option>
        </select>
        <select value={traffic} onChange={(e) => onTrafficChange(e.target.value)}>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
        <select value={weather} onChange={(e) => onWeatherChange(e.target.value)}>
          <option>Clear</option>
          <option>Cloudy</option>
          <option>Rainy</option>
          <option>Stormy</option>
        </select>
        <input
          type="number"
          min={1}
          value={passengerCount}
          onChange={(e) => onPassengerCountChange(Number(e.target.value))}
          placeholder="Passenger count"
        />
      </div>
      <button className="cta-button" onClick={onSubmit} disabled={loading}>
        {loading ? 'Predicting...' : 'Get Fare'}
      </button>
    </div>
  )
}
