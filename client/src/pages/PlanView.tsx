import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { usePlanStore } from '../stores/planStore';
import { ChevronDown, Clock, BookOpen } from 'lucide-react';

const PHASES = [
  { phase: 1, label: '第一阶段：技巧突击', days: 'Day 1-4', color: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/30', dot: 'bg-blue-400',
    target: { listening: 115, reading: 138, writing: 120, probability: 38 },
    desc: '目标：听力 87→115, 过线概率 25%→38%' },
  { phase: 2, label: '第二阶段：量化刷题', days: 'Day 5-10', color: 'from-brand-orange/20 to-yellow-500/20', border: 'border-brand-orange/30', dot: 'bg-brand-orange',
    target: { listening: 145, reading: 150, writing: 125, probability: 62 },
    desc: '目标：听力 115→145, 阅读 132→150, 过线概率 38%→62%' },
  { phase: 3, label: '第三阶段：实战适配', days: 'Day 11-14', color: 'from-brand-green/20 to-emerald-500/20', border: 'border-brand-green/30', dot: 'bg-brand-green',
    target: { listening: 150, reading: 153, writing: 128, probability: 78 },
    desc: '目标：听力 145→150, 写译 120→128, 过线概率 62%→78%' },
];

const MODULE_ICONS: Record<string, string> = {
  listening: '🎧', reading: '📖', writing: '✍️', translation: '🌏',
  vocabulary: '📝', mock_exam: '📋', review: '🔄', preparation: '🎒',
};

export default function PlanView() {
  const { plan, loadPlan, loadCalendar, calendar } = usePlanStore();
  const [expanded, setExpanded] = useState<number[]>([1, 2, 3]);

  useEffect(() => {
    loadPlan();
    loadCalendar();
  }, [loadPlan, loadCalendar]);

  const togglePhase = (phase: number) => {
    setExpanded(prev => prev.includes(phase) ? prev.filter(p => p !== phase) : [...prev, phase]);
  };

  const phases = plan?.phases || PHASES.map(p => ({ ...p, days_detail: [], modules_summary: [] }));
  // Safe total_hours extraction (API might return object {h: N} or number)
  let totalHours = 52;
  if (typeof plan?.total_hours === 'number') totalHours = plan.total_hours;
  else if (plan?.total_hours?.h) totalHours = Math.round(plan.total_hours.h);

  return (
    <div className="space-y-6 animate-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wider">14 天冲刺计划</h1>
          <p className="text-sm text-white/40 mt-1">
            工作日 4 小时 · 周末 6.5 小时 · 共 {totalHours} 小时
          </p>
        </div>
        <Link
          to="/checkin"
          className="glass glass-hover px-5 py-2.5 rounded-xl text-sm font-medium text-brand-orange flex items-center gap-2"
        >
          今日打卡 →
        </Link>
      </div>

      {phases.map((phase: any, pi: number) => {
        const isExpanded = expanded.includes(phase.phase);
        const meta = PHASES[pi];

        return (
          <div
            key={phase.phase}
            className={`glass overflow-hidden border ${meta.border} bg-gradient-to-br ${meta.color}`}
          >
            {/* Phase Header */}
            <button
              onClick={() => togglePhase(phase.phase)}
              className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/[0.02] transition"
            >
              <div className={`w-3 h-3 rounded-full ${meta.dot}`} />
              <div className="flex-1">
                <h2 className="text-lg font-bold text-white">{phase.label}</h2>
                <p className="text-xs text-white/40 mt-0.5">{meta.desc}</p>
                <p className="text-[10px] text-white/20">{phase.days} · {(phase.days_detail || []).reduce((a: number, d: any) => a + d.task_count, 0)} 个任务</p>
              </div>
              <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.3 }}>
                <ChevronDown size={20} className="text-white/30" />
              </motion.div>
            </button>

            {/* Day Cards */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(phase.days_detail || []).map((day: any) => {
                      const calDay = calendar?.days?.find((d: any) => d.day_number === day.day_number);
                      const isDone = calDay?.status === 'completed';
                      const isPartial = calDay?.status === 'partial';

                      return (
                        <Link
                          key={day.day_number}
                          to={`/plan/${day.day_number}`}
                          className={`glass-hover p-4 rounded-xl border transition-all ${
                            isDone ? 'border-brand-green/30 bg-brand-green/5' :
                            isPartial ? 'border-brand-orange/20 bg-brand-orange/5' :
                            'border-white/5'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-white/50">
                              Day {day.day_number}
                              {[4,7,9,11].includes(day.day_number) && ' 🔥'}
                            </span>
                            {isDone && <span className="text-[10px] text-brand-green">✓ 完成</span>}
                            {isPartial && <span className="text-[10px] text-brand-orange">进行中</span>}
                          </div>

                          <div className="text-sm text-white/80 font-medium mb-2">
                            {day.task_count} 个任务
                          </div>

                          <div className="flex items-center gap-2 text-xs text-white/30">
                            <Clock size={12} />
                            <span>{day.total_minutes} 分钟</span>
                            <span className="mx-1">·</span>
                            <BookOpen size={12} />
                            <span>{Math.round(day.total_minutes / 60 * 10) / 10} 小时</span>
                          </div>

                          {/* Mini visual progress ring */}
                          <div className="mt-3 w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isDone ? 'bg-brand-green' : isPartial ? 'bg-brand-orange' : 'bg-transparent'
                              }`}
                              style={{ width: isDone ? '100%' : isPartial ? '35%' : '0%' }}
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
