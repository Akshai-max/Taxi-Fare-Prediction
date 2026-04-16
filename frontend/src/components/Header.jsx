import { motion } from 'framer-motion'

export function Header({ darkMode, onToggleTheme }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass-card premium-shadow mb-4 flex items-center justify-between rounded-2xl px-4 py-3 md:px-6"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#03AED2]">RideFare 3D</p>
        <h1 className="font-display text-[28px] font-bold text-slate-900 dark:text-slate-100 md:text-[32px]">
          Premium Fare Dashboard
        </h1>
      </div>
      <button
        onClick={onToggleTheme}
        className="ripple rounded-full bg-[#03AED2] px-4 py-2 text-sm font-semibold text-white transition hover:scale-105 active:scale-95"
      >
        {darkMode ? 'Light Mode' : 'Dark Mode'}
      </button>
    </motion.header>
  )
}
