import { Flame } from 'lucide-react';
import { usePlanStore } from '../../stores/planStore';
import { useEffect } from 'react';

export default function TopBar() {
  const { streak, loadStreak } = usePlanStore();
  useEffect(() => { loadStreak(); const i = setInterval(loadStreak, 30000); return () => clearInterval(i); }, [loadStreak]);
  const s = streak?.current_streak || 0;
  const day = (streak?.total_days_elapsed || 0) + 1;

  return (
    <header className="fixed top-0 left-0 md:left-[220px] right-0 h-14 md:h-16 z-20 flex items-center justify-between px-4 md:px-6 bg-[#0a0f1e]/70 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center gap-2 md:gap-3">
        {/* Mobile logo */}
        <span className="md:hidden text-lg">🏔️</span>
        <div className="text-xs md:text-sm text-white/50 md:text-white/60 font-medium tracking-wider">
          📅 Day {day}
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <div className="flex items-center gap-1.5 md:gap-2 glass rounded-full px-3 py-1 md:px-4 md:py-1.5">
          <Flame size={16} className={`text-brand-orange ${s >= 6 ? 'animate-flame-flicker' : ''}`} />
          <span className="text-xs md:text-sm font-bold text-brand-orange">{s}</span>
          <span className="text-[9px] md:text-xs text-white/30 hidden sm:inline">天</span>
        </div>
      </div>
    </header>
  );
}
