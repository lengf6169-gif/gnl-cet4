import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  show: boolean;
  onClose: () => void;
}

export default function Celebration({ show, onClose }: Props) {
  useEffect(() => {
    if (!show) return;

    // Fire confetti from left and right
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#FF6B35', '#FFD166', '#00C853', '#60A5FA'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#FF6B35', '#FFD166', '#00C853', '#60A5FA'],
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    };

    // Big burst at start
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { x: 0.5, y: 0.5 },
      colors: ['#FF6B35', '#FFD166', '#00C853', '#60A5FA'],
    });

    frame();

    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.5, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="glass p-8 text-center max-w-sm mx-4"
          >
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-white mb-2">今日全部完成！</h2>
            <p className="text-white/50 mb-4">太棒了！你离 425 分又近了一步 🏔️</p>
            <div className="flex justify-center gap-2">
              {['🔥', '💪', '⭐', '🏆'].map((emoji, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 0 }}
                  animate={{ y: [0, -15, 0] }}
                  transition={{ duration: 1, delay: i * 0.15, repeat: Infinity, repeatDelay: 1 }}
                  className="text-2xl"
                >
                  {emoji}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
