import { motion } from 'framer-motion'

const iconById = {
  bike: '🏍',
  auto: '🛺',
  cab: '🚕',
}

export function RideCard({ option, selected, price, onSelect }) {
  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onSelect(option.id)}
      className={`glass-card premium-shadow flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
        selected
          ? 'border-[#D12052] shadow-[0_0_0_3px_rgba(209,32,82,0.25)]'
          : 'border-transparent hover:border-[#F45B26]/60'
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#03AED2]/15 text-xl">{iconById[option.id]}</span>
        <div>
          <p className="font-display text-[18px] font-semibold text-slate-900 dark:text-slate-100">{option.title}</p>
          <p className="text-xs text-slate-500 dark:text-slate-300">{option.etaMin} min away</p>
        </div>
      </div>
      <p className="text-[20px] font-bold text-[#F8DE22]">{price}</p>
    </motion.button>
  )
}
