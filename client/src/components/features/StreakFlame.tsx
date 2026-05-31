import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface Props {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function StreakFlame({ streak, size = 'md' }: Props) {
  const dims = { sm: 16, md: 24, lg: 36 };
  const sizePx = dims[size];

  const level = streak >= 10 ? 'large' : streak >= 5 ? 'medium' : streak >= 2 ? 'small' : 'none';
  const colorMap = {
    none: 'text-white/20',
    small: 'text-brand-orange/60',
    medium: 'text-brand-orange',
    large: 'text-yellow-400',
  };

  return (
    <motion.div
      animate={level === 'large' ? { scale: [1, 1.1, 1] } : {}}
      transition={{ duration: 1.5, repeat: Infinity }}
      className={`relative ${colorMap[level]}`}
    >
      <Flame size={sizePx} className={level !== 'none' ? 'animate-flame-flicker' : ''} />

      {level === 'large' && (
        <>
          <motion.div
            className="absolute inset-0 rounded-full bg-yellow-400/20"
            animate={{ scale: [1, 2, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.div
            className="absolute inset-0 rounded-full bg-orange-500/10"
            animate={{ scale: [1, 1.8, 1], opacity: [0.2, 0, 0.2] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          />
        </>
      )}
    </motion.div>
  );
}
