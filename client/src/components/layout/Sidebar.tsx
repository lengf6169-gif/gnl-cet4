import { NavLink } from 'react-router-dom';
import { LayoutDashboard, List, CheckSquare, Timer, BookOpen, TrendingUp, Library } from 'lucide-react';

const links = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/plan', icon: List, label: '计划' },
  { to: '/checkin', icon: CheckSquare, label: '打卡' },
  { to: '/timer', icon: Timer, label: '计时' },
  { to: '/resources', icon: BookOpen, label: '资源' },
  { to: '/mock', icon: TrendingUp, label: '成绩' },
  { to: '/vocabulary', icon: Library, label: '词汇' },
];

export default function Sidebar() {
  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-[220px] z-30 flex-col border-r border-white/5 bg-[#0a0f1e]/80 backdrop-blur-xl">
        <NavLink to="/" className="h-16 flex items-center px-6 border-b border-white/5 cursor-pointer hover:bg-white/[0.02] transition no-underline">
          <span className="text-2xl mr-3">🏔️</span>
          <div>
            <div className="text-sm font-bold tracking-wider text-white">Gnl</div>
            <div className="text-[10px] text-white/30 tracking-widest">CET-4 SPRINT</div>
          </div>
        </NavLink>
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 no-underline cursor-pointer ${
                  isActive ? 'bg-brand-orange/15 text-brand-orange' : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-6 py-4 border-t border-white/5">
          <div className="text-[10px] text-white/20 text-center">Gnl · 四级冲刺</div>
        </div>
      </aside>

      {/* ── Mobile Bottom Tab Bar ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0a0f1e]/95 backdrop-blur-xl border-t border-white/8 safe-bottom">
        <div className="flex justify-around items-center h-16 px-1">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 min-w-0 flex-1 h-full transition-colors no-underline ${
                  isActive ? 'text-brand-orange' : 'text-white/30'
                }`}>
              <Icon size={20} />
              <span className="text-[10px] leading-none">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
