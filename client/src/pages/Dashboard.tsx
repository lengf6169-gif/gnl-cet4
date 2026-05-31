import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDashboardStore } from '../stores/dashboardStore';
import { usePlanStore } from '../stores/planStore';
import { Flame, Clock, Target, TrendingUp, CheckCircle2, Calendar as CalIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Celebration from '../components/features/Celebration';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, load } = useDashboardStore();
  const { streak, todayTasks, loadToday, loadStreak, loadCalendar, calendar, toggleCheckin, loadCheckins, checkins } = usePlanStore();
  const [showCelebration, setShowCelebration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshAll = useCallback(async () => {
    try { await Promise.all([load(), loadToday(), loadStreak(), loadCalendar()]); setError(''); }
    catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }, [load, loadToday, loadStreak, loadCalendar]);

  useEffect(() => { refreshAll(); }, [refreshAll]);
  useEffect(() => { const i = setInterval(refreshAll, 60000); return () => clearInterval(i); }, [refreshAll]);

  const handleCheckin = async (taskId: number) => {
    try { const r = await toggleCheckin(taskId); if (r?.celebration) setShowCelebration(true); await Promise.all([load(), loadToday(), loadStreak(), loadCheckins()]); }
    catch (e: any) { console.error(e); }
  };

  if (loading && !data) return <div className="flex items-center justify-center h-40 text-white/40 animate-pulse">加载中...</div>;
  if (error && !data) return <div className="glass p-8 text-center"><div className="text-4xl mb-4">🔌</div><p className="text-white/50 mb-4">{error}</p><button onClick={refreshAll} className="px-4 py-2 rounded-xl bg-brand-orange text-white text-sm">重试</button></div>;

  const today = data?.today || { completed_tasks: 0, total_tasks: 0, completion_pct: 0 };
  const study_time = data?.study_time || { today_minutes: 0, total_minutes: 0 };
  const mock = data?.mock || { latest_total: null, pass_probability: null, mock_count: 0, next_mock_day: null, prob_breakdown: null };
  const overall = data?.overall_progress || { completion_pct: 0, tasks_completed: 0, tasks_total: 0, days_completed: 0, days_total: 14 };
  const s = streak?.current_streak || 0;
  const tasks = todayTasks?.tasks || [];
  const checkinsList = checkins?.checkins || [];
  const todayDone = checkinsList.filter((c: any) => c.status === 'completed');

  return (
    <div className="space-y-4 md:space-y-6 max-w-6xl mx-auto" style={{ animation: 'fadeIn 0.3s ease-out, slideUp 0.5s ease-out' }}>
      <Celebration show={showCelebration} onClose={() => setShowCelebration(false)} />

      {/* Stats Row — 2 cols mobile, 4 cols desktop */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <StatCard icon={<CheckCircle2 size={18} />} label="今日进度"
          value={`${today.completed_tasks}/${today.total_tasks}`} color="text-brand-green" onClick={() => navigate('/checkin')} />
        <StatCard icon={<Flame size={18} />} label="连续打卡" value={`${s} 天`}
          color={s >= 5 ? 'text-yellow-400' : s >= 2 ? 'text-brand-orange' : 'text-white/30'} />
        <StatCard icon={<Clock size={18} />} label="今日学习" value={`${study_time.today_minutes}分`
        } color="text-blue-400" />
        <StatCard icon={<TrendingUp size={18} />} label="过线概率"
          value={mock.pass_probability ? `${Math.round(mock.pass_probability * 100)}%` : '--'}
          color={mock.pass_probability && mock.pass_probability >= 0.7 ? 'text-brand-green' : mock.pass_probability && mock.pass_probability >= 0.4 ? 'text-brand-orange' : 'text-red-400'} />
      </div>

      {/* Main Content — single col mobile, 2 col desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Left */}
        <div className="space-y-4">
          {/* Progress */}
          <div className="glass p-4 md:p-5">
            <h3 className="text-sm font-medium text-white/50 mb-3 tracking-wider">14 天总进度</h3>
            <div className="flex items-center gap-4 md:gap-6">
              <div className="relative w-20 h-20 md:w-24 md:h-24 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
                  <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#FF6B35" strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 42}`} initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - overall.completion_pct / 100) }}
                    transition={{ duration: 1.5, ease: 'easeOut' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg md:text-xl font-bold text-white">{overall.completion_pct}%</span>
                  <span className="text-[10px] text-white/30">{overall.tasks_completed}/{overall.tasks_total}</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-xs md:text-sm"><span className="text-white/40">今日任务</span><span className="text-white/80">{today.completed_tasks}/{today.total_tasks}</span></div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden my-1.5">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-green" initial={{ width: 0 }} animate={{ width: `${today.completion_pct}%` }} transition={{ duration: 0.8 }} />
                </div>
                <div className="flex justify-between text-xs md:text-sm"><span className="text-white/40">已完天数</span><span className="text-white/80">{overall.days_completed}/{overall.days_total}</span></div>
                <div className="h-2 rounded-full bg-white/5 overflow-hidden mt-1.5">
                  <motion.div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-400" initial={{ width: 0 }} animate={{ width: `${(overall.days_completed / 14) * 100}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
                </div>
              </div>
            </div>
          </div>

          {/* Today's Tasks Mini */}
          <div className="glass p-4 md:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white/50 tracking-wider">今日待办</h3>
              <Link to="/checkin" className="text-xs text-brand-orange hover:underline">查看全部 →</Link>
            </div>
            {tasks.length === 0 && <p className="text-sm text-white/20 text-center py-4">今天没有安排任务</p>}
            {tasks.slice(0, 4).map((task: any, i: number) => {
              const ci = checkinsList.find((c: any) => c.task_id === task.id);
              const done = ci?.status === 'completed';
              return (
                <div key={task.id} onClick={() => handleCheckin(task.id)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl transition-all duration-200 mb-1.5 cursor-pointer ${
                    done ? 'bg-brand-green/5 border border-brand-green/10' : 'bg-white/[0.02] hover:bg-white/5 border border-transparent'}`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${done ? 'border-brand-green bg-brand-green' : 'border-white/20'}`}>
                    {done && <CheckCircle2 size={12} className="text-white" />}
                  </div>
                  <span className={`flex-1 text-xs truncate ${done ? 'text-white/30 line-through' : 'text-white/80'}`}>{task.title}</span>
                  <span className="text-[10px] text-white/20 shrink-0">{task.planned_minutes}分</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right */}
        <div className="space-y-4">
          {/* Probability gauge + breakdown */}
          <div className="glass p-4 md:p-5">
            <h3 className="text-sm font-medium text-white/50 mb-3 tracking-wider flex items-center gap-2"><Target size={14} /> 过线概率</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="relative w-16 h-16 md:w-20 md:h-20 shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                  <motion.circle cx="50" cy="50" r="40" fill="none"
                    stroke={mock.pass_probability && mock.pass_probability >= 0.7 ? '#00C853' : mock.pass_probability && mock.pass_probability >= 0.4 ? '#FF6B35' : '#ef4444'}
                    strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 40}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - (mock.pass_probability || 0.25)) }}
                    transition={{ duration: 1.5, ease: 'easeOut' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-sm md:text-lg font-bold text-white">{mock.pass_probability ? Math.round(mock.pass_probability * 100) : 25}%</span>
                </div>
              </div>
              <div className="flex-1">
                {mock.prob_breakdown && Object.entries(mock.prob_breakdown).filter(([k]) => k !== 'base').map(([key, item]: any) => (
                  <div key={key} className="flex items-center gap-1 text-[9px] mb-0.5">
                    <span className="w-12 text-white/25 text-right truncate">{item.label}</span>
                    <div className="flex-1 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div className={`h-full rounded-full ${item.completed > 0 ? 'bg-brand-orange' : 'bg-white/5'}`} style={{ width: `${Math.min(100, item.completed * 100)}%` }} />
                    </div>
                    <span className="w-8 text-white/30">{Math.round(item.weight * item.completed * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Calendar mini — hidden on small mobile */}
          <div className="glass p-4 md:p-5 hidden sm:block">
            <h3 className="text-sm font-medium text-white/50 mb-3 tracking-wider flex items-center gap-2"><CalIcon size={14} /> 打卡日历</h3>
            <div className="grid grid-cols-7 gap-1">
              {['一','二','三','四','五','六','日'].map(d => <div key={d} className="text-[9px] text-white/20 text-center py-0.5">{d}</div>)}
              {(calendar?.days || []).map((day: any) => (
                <div key={day.date} className={`w-full aspect-square rounded text-[9px] font-medium flex items-center justify-center ${
                  day.status === 'completed' ? 'bg-brand-green/30 text-brand-green' : day.status === 'partial' ? 'bg-brand-orange/15 text-brand-orange' : 'bg-white/5 text-white/20'
                }`}>{new Date(day.date + 'T00:00:00').getDate()}</div>
              ))}
            </div>
          </div>

          {/* Quick Links — 4 cols on mobile too */}
          <div className="grid grid-cols-4 gap-2">
            <Link to="/checkin" className="glass hover:bg-white/[0.06] transition p-3 text-center block cursor-pointer"><div className="text-xl mb-0.5">✅</div><div className="text-[10px] text-white/50">打卡</div></Link>
            <Link to="/timer" className="glass hover:bg-white/[0.06] transition p-3 text-center block cursor-pointer"><div className="text-xl mb-0.5">⏱️</div><div className="text-[10px] text-white/50">计时</div></Link>
            <Link to="/resources" className="glass hover:bg-white/[0.06] transition p-3 text-center block cursor-pointer"><div className="text-xl mb-0.5">📚</div><div className="text-[10px] text-white/50">资源</div></Link>
            <Link to="/mock/new" className="glass hover:bg-white/[0.06] transition p-3 text-center block cursor-pointer"><div className="text-xl mb-0.5">📝</div><div className="text-[10px] text-white/50">模考</div></Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, onClick }: { icon: any; label: string; value: string; color: string; onClick?: () => void }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} onClick={onClick}
      className="glass p-3 md:p-4 hover:bg-white/[0.06] transition cursor-pointer">
      <div className={`${color} mb-1 md:mb-2`}>{icon}</div>
      <div className="text-lg md:text-2xl font-bold text-white">{value}</div>
      <div className="text-[10px] md:text-xs text-white/30">{label}</div>
    </motion.div>
  );
}
