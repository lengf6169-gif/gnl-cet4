import { motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';

interface Props {
  taskId: number;
  completed: boolean;
  onToggle: (taskId: number) => void;
}

export default function CheckInButton({ taskId, completed, onToggle }: Props) {
  return (
    <motion.button
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.08 }}
      onClick={() => onToggle(taskId)}
      className={`relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 ${
        completed
          ? 'bg-brand-green/20 border border-brand-green/40 text-brand-green shadow-lg shadow-brand-green/20'
          : 'bg-white/5 border border-white/10 text-white/30 hover:text-white/60 hover:bg-white/10'
      }`}
    >
      <motion.div
        key={completed ? 'done' : 'pending'}
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 90 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      >
        {completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
      </motion.div>

      {completed && (
        <motion.div
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 rounded-xl bg-brand-green/30"
        />
      )}
    </motion.button>
  );
}
