import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { usePlanStore } from '../stores/planStore';
import { Clock, ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import CheckInButton from '../components/features/CheckInButton';
import Celebration from '../components/features/Celebration';

const MODULE_ICONS: Record<string, string> = {
  listening: '🎧', reading: '📖', writing: '✍️', translation: '🌏',
  vocabulary: '📝', mock_exam: '📋', review: '🔄', preparation: '🎒',
};
const MODULE_COLORS: Record<string, string> = {
  listening: 'border-l-red-500', vocabulary: 'border-l-orange-500',
  reading: 'border-l-yellow-400', writing: 'border-l-yellow-400',
  translation: 'border-l-yellow-400', mock_exam: 'border-l-yellow-400',
  review: 'border-l-white/15', preparation: 'border-l-white/15',
};
const PRIORITY: Record<string, { label: string; color: string }> = {
  listening: { label: '核心', color: 'text-red-400 bg-red-500/10' },
  vocabulary: { label: '核心', color: 'text-orange-400 bg-orange-500/10' },
  reading: { label: '重要', color: 'text-yellow-400 bg-yellow-500/10' },
  writing: { label: '重要', color: 'text-yellow-400 bg-yellow-500/10' },
  translation: { label: '重要', color: 'text-yellow-400 bg-yellow-500/10' },
  mock_exam: { label: '重要', color: 'text-yellow-400 bg-yellow-500/10' },
  review: { label: '可选', color: 'text-white/20 bg-white/5' },
  preparation: { label: '可选', color: 'text-white/20 bg-white/5' },
};

export default function DailyDetail() {
  const { day } = useParams();
  const { todayTasks, checkins, loadToday, loadCheckins, toggleCheckin, loadStreak } = usePlanStore();
  const [showCelebration, setShowCelebration] = useState(false);
  const [qualityPopup, setQualityPopup] = useState<{ taskId: number } | null>(null);

  useEffect(() => { loadToday(); loadCheckins(); loadStreak(); }, [loadToday, loadCheckins, loadStreak]);

  // ── ALL derived state defined BEFORE any useCallback that references them ──
  const tasks = day ? (todayTasks?.day_number === Number(day) ? todayTasks.tasks : []) : (todayTasks?.tasks || []);
  const checkinsList = checkins?.checkins || [];
  const dayNum = todayTasks?.day_number || 1;
  const phase = todayTasks?.phase || 1;
  const isWeekend = todayTasks?.is_weekend || false;
  const phaseLabel = phase === 3 ? '实战适配' : phase === 2 ? '量化刷题' : '技巧突击';
  const completedCount = checkinsList.filter((c: any) => c.status === 'completed').length;
  const allDone = tasks.length > 0 && completedCount === tasks.length;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const doCheckin = useCallback(async (taskId: number, quality?: string) => {
    const result = await toggleCheckin(taskId);
    if (quality) {
      try { await fetch('/api/checkins', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task_id: taskId, quality }) }); } catch {}
    }
    await loadCheckins(); await loadToday(); await loadStreak();
    if (result?.celebration) setShowCelebration(true);
    setQualityPopup(null);
  }, [toggleCheckin, loadCheckins, loadToday, loadStreak]);

  const handleCheckin = useCallback((taskId: number) => {
    const task = tasks.find((t: any) => t.id === taskId);
    const ci = checkinsList.find((c: any) => c.task_id === taskId);
    if (task?.module === 'listening' && ci?.status !== 'completed') {
      setQualityPopup({ taskId });
      return;
    }
    doCheckin(taskId);
  }, [tasks, checkinsList, doCheckin]);

  const handleCheckAll = async () => {
    for (const task of tasks) {
      const ci = checkinsList.find((c: any) => c.task_id === task.id);
      if (ci?.status !== 'completed') await toggleCheckin(task.id);
    }
    await loadCheckins(); await loadToday(); await loadStreak();
    setShowCelebration(true);
  };

  return (
    <div className="space-y-6 animate-in max-w-3xl mx-auto">
      <Celebration show={showCelebration} onClose={() => setShowCelebration(false)} />

      {/* Quality popup for listening tasks */}
      {qualityPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setQualityPopup(null)}>
          <div className="glass p-6 max-w-sm mx-4 text-center" onClick={e => e.stopPropagation()}>
            <div className="text-3xl mb-3">🎧</div>
            <h3 className="text-white font-bold mb-2">听力完成质量</h3>
            <p className="text-xs text-white/30 mb-4">认真程度影响过线概率计算</p>
            <div className="space-y-2">
              {[{ q: 'intensive', label: '精听', desc: '逐句听写+复盘 → 完整加分', icon: '🎯' },
                { q: 'normal', label: '正常', desc: '做题+对答案 → 标准加分', icon: '✅' },
                { q: 'casual', label: '仅泛听', desc: '只听没复盘 → 减半加分', icon: '🎵' },
              ].map(opt => (
                <button key={opt.q} onClick={() => doCheckin(qualityPopup.taskId, opt.q)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-brand-orange/30 transition text-left">
                  <span className="text-xl">{opt.icon}</span>
                  <div><div className="text-sm text-white font-medium">{opt.label}</div><div className="text-[10px] text-white/30">{opt.desc}</div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/plan" className="text-white/30 hover:text-white/60 transition"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wider">Day {dayNum} · {phaseLabel}</h1>
            <p className="text-sm text-white/30 mt-0.5">{isWeekend ? '🏖️ 周末深度学习日' : '📚 工作日高效学习'}</p>
          </div>
        </div>
        {!allDone && tasks.length > 0 && (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleCheckAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-orange/15 border border-brand-orange/30 text-brand-orange text-sm font-medium hover:bg-brand-orange/20 transition">
            <Sparkles size={14} /> 一键全部打卡
          </motion.button>
        )}
      </div>

      {/* Progress bar + Priority legend */}
      <div className="glass p-4">
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="text-white/50">今日进度</span>
          <span className="text-white/80 font-bold">{completedCount}/{tasks.length} {allDone ? '🎉 全部完成！' : ''}</span>
        </div>
        <div className="h-3 rounded-full bg-white/5 overflow-hidden">
          <motion.div className={`h-full rounded-full transition-all ${allDone ? 'bg-gradient-to-r from-brand-green to-emerald-400' : 'bg-gradient-to-r from-brand-orange to-yellow-400'}`}
            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
        </div>
        <div className="flex items-center gap-3 mt-3 text-[10px]">
          <span className="flex items-center gap-1 text-red-400/60"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> 核心：必须完成</span>
          <span className="flex items-center gap-1 text-yellow-400/60"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> 重要：漏可补</span>
          <span className="flex items-center gap-1 text-white/15"><span className="w-2 h-2 rounded-full bg-white/15 inline-block" /> 可选：量力</span>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {tasks.map((task: any, i: number) => {
          const ci = checkinsList.find((c: any) => c.task_id === task.id);
          const done = ci?.status === 'completed';
          const pri = PRIORITY[task.module];
          return (
            <motion.div key={task.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className={`glass p-4 border-l-4 ${MODULE_COLORS[task.module] || 'border-l-white/10'} ${done ? 'opacity-50' : 'hover:bg-white/[0.04]'}`}>
              <div className="flex items-start gap-4">
                <CheckInButton taskId={task.id} completed={done} onToggle={handleCheckin} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {pri && <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${pri.color}`}>{pri.label}</span>}
                    <span className="text-lg">{MODULE_ICONS[task.module] || '📌'}</span>
                    <h3 className={`text-sm font-medium ${done ? 'text-white/30 line-through' : 'text-white/90'}`}>{task.title}</h3>
                  </div>
                  {task.description && <p className="text-xs text-white/30 mt-1.5 leading-relaxed ml-8">{task.description}</p>}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-white/20 shrink-0">
                  <Clock size={12} /><span>{task.planned_minutes} 分钟</span>
                </div>
              </div>
            </motion.div>
          );
        })}
        {tasks.length === 0 && (
          <div className="glass p-12 text-center"><div className="text-4xl mb-4">📅</div><p className="text-white/40">今天没有安排任务</p><p className="text-white/20 text-sm mt-1">14 天计划之外的日子，可以自由复习</p></div>
        )}
      </div>
    </div>
  );
}
