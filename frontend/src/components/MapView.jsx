import { motion } from 'framer-motion'
import { MapVisualizationPane } from './MapVisualizationPane'

export function MapView({ points, darkMode, loading }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card premium-shadow relative min-h-[360px] overflow-hidden rounded-2xl border border-white/40 p-2 md:min-h-[460px]"
    >
      <MapVisualizationPane points={points} themeMode={darkMode ? 'dark' : 'light'} />
      {loading ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-slate-900/15">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#03AED2]/40 border-t-[#F45B26]" />
        </div>
      ) : null}
    </motion.section>
  )
}
