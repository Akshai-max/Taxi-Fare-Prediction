import { motion } from 'framer-motion'

const fieldClassName =
  'w-full rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-[14px] text-slate-700 outline-none transition focus:border-[#03AED2] focus:ring-2 focus:ring-[#03AED2]/35 dark:border-[#03AED2]/25 dark:bg-[#121A2A] dark:text-slate-100'

const labelClassName = 'mb-1 block text-[12px] font-medium text-slate-500 dark:text-slate-300'

export function Sidebar({
  form,
  loading,
  disabled,
  onChange,
  onSubmit,
}) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35 }}
      className="glass-card premium-shadow rounded-2xl p-4 md:p-5"
    >
      <h2 className="font-display text-[20px] font-semibold text-slate-900 dark:text-slate-100">Plan Your Ride</h2>
      <p className="mb-4 text-[13px] text-slate-500 dark:text-slate-300">Enter trip details for live fare intelligence.</p>

      <div className="grid gap-3">
        <div>
          <label className={labelClassName}>Pickup</label>
          <input className={fieldClassName} value={form.pickup} onChange={(e) => onChange('pickup', e.target.value)} placeholder="Pickup location" />
        </div>
        <div>
          <label className={labelClassName}>Drop</label>
          <input className={fieldClassName} value={form.drop} onChange={(e) => onChange('drop', e.target.value)} placeholder="Drop location" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClassName}>Time</label>
            <select className={fieldClassName} value={form.timeOfDay} onChange={(e) => onChange('timeOfDay', e.target.value)}>
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Evening</option>
              <option>Night</option>
            </select>
          </div>
          <div>
            <label className={labelClassName}>Day</label>
            <select className={fieldClassName} value={form.dayOfWeek} onChange={(e) => onChange('dayOfWeek', e.target.value)}>
              <option>Monday</option>
              <option>Tuesday</option>
              <option>Wednesday</option>
              <option>Thursday</option>
              <option>Friday</option>
              <option>Saturday</option>
              <option>Sunday</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClassName}>Traffic</label>
            <select className={fieldClassName} value={form.traffic} onChange={(e) => onChange('traffic', e.target.value)}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>
          <div>
            <label className={labelClassName}>Weather</label>
            <select className={fieldClassName} value={form.weather} onChange={(e) => onChange('weather', e.target.value)}>
              <option>Clear</option>
              <option>Cloudy</option>
              <option>Rainy</option>
              <option>Stormy</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelClassName}>Passengers</label>
          <input
            type="number"
            min={1}
            max={8}
            className={fieldClassName}
            value={form.passengerCount}
            onChange={(e) => onChange('passengerCount', Number(e.target.value) || 1)}
          />
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={disabled || loading}
        className="ripple mt-4 w-full rounded-xl bg-gradient-to-r from-[#03AED2] via-[#F45B26] to-[#03AED2] px-4 py-3 text-[15px] font-semibold text-white transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Predicting Fare...' : 'Get Fare'}
      </button>
    </motion.aside>
  )
}
