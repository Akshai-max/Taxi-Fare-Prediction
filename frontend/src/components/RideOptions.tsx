const RIDE_OPTIONS = [
  { id: 'bike', title: 'Bike', icon: '🏍', etaMin: 3, multiplier: 0.8 },
  { id: 'auto', title: 'Auto', icon: '🛺', etaMin: 5, multiplier: 1.0 },
  { id: 'cab', title: 'Cab', icon: '🚕', etaMin: 7, multiplier: 1.5 },
] as const

type RideOptionId = (typeof RIDE_OPTIONS)[number]['id']

type RideOptionsProps = {
  selectedOption: RideOptionId
  baseFare: number | null
  onSelect: (id: RideOptionId) => void
}

export function RideOptions({ selectedOption, baseFare, onSelect }: RideOptionsProps) {
  return (
    <div className="ride-options">
      {RIDE_OPTIONS.map((option) => {
        const price = baseFare === null ? '--' : (baseFare * option.multiplier).toFixed(2)
        const isActive = selectedOption === option.id
        return (
          <button
            key={option.id}
            className={`ride-card glass ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(option.id)}
          >
            <span className="ride-icon">{option.icon}</span>
            <div>
              <h3>{option.title}</h3>
              <p>{option.etaMin} min away</p>
            </div>
            <strong>{price === '--' ? '--' : `₹${price}`}</strong>
          </button>
        )
      })}
    </div>
  )
}

export type { RideOptionId }
