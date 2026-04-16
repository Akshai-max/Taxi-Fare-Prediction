import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect } from 'react'

function CountValue({ value, prefix = '', suffix = '' }) {
  const safeValue = Number(value)
  if (!Number.isFinite(safeValue)) {
    return <span>--</span>
  }

  const motionValue = useMotionValue(0)
  const displayValue = useTransform(() => `${prefix}${motionValue.get().toFixed(1)}${suffix}`)

  useEffect(() => {
    const controls = animate(motionValue, safeValue, { duration: 0.65, ease: 'easeOut' })
    return () => controls.stop()
  }, [motionValue, safeValue])

  return (
    <motion.span>
      {displayValue}
    </motion.span>
  )
}

export function FareDisplay({ distanceKm, durationMin, totalFare }) {
  return (
    <section className="glass-card premium-shadow grid gap-3 rounded-2xl p-4 text-center sm:grid-cols-3">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-300">Distance</p>
        <p className="font-display text-[20px] font-bold text-slate-900 dark:text-slate-100">
          {distanceKm === null ? '--' : <CountValue value={distanceKm} suffix=" km" />}
        </p>
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-300">Duration</p>
        <p className="font-display text-[20px] font-bold text-slate-900 dark:text-slate-100">
          {durationMin === null ? '--' : <CountValue value={durationMin} suffix=" min" />}
        </p>
      </div>
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-300">Estimated Fare</p>
        <p className="font-display text-[24px] font-bold text-[#F8DE22]">
          {totalFare === null ? '--' : <CountValue value={totalFare} prefix="₹" />}
        </p>
      </div>
    </section>
  )
}
