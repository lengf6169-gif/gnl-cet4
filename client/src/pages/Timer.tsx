import { useEffect, useRef, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Bell, Clock } from 'lucide-react';
import { useTimerStore } from '../stores/timerStore';
import { startSession, endSession, fetchTodaySessions } from '../api/client';

const SESSION_TYPES = [
  { key: 'pomodoro' as const, label: '🍅 番茄钟', minutes: 25 },
  { key: 'deep' as const, label: '🧠 深度专注', minutes: 45 },
  { key: 'custom' as const, label: '⏱️ 自定义', minutes: 30 },
];

export default function Timer() {
  const store = useTimerStore();
  const intervalRef = useRef<number | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [todayActual, setTodayActual] = useState(0);
  const [showNotification, setShowNotification] = useState(false);
  const [selectedType, setSelectedType] = useState<'pomodoro' | 'deep' | 'custom'>('pomodoro');

  // Load today's sessions
  const loadSessions = useCallback(async () => {
    try {
      const data = await fetchTodaySessions();
      setSessions(data.sessions || []);
      setTodayActual(data.today_actual_minutes || 0);
    } catch {}
  }, []);

  useEffect(() => { loadSessions(); }, [loadSessions]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Timer tick
  useEffect(() => {
    if (store.isRunning && !store.isPaused) {
      intervalRef.current = window.setInterval(() => {
        store.tick();
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [store.isRunning, store.isPaused]);

  // Check for timer completion
  useEffect(() => {
    if (store.remainingSeconds === 0 && store.totalSeconds > 0 && !store.isRunning) {
      // Timer finished
      if (store.sessionId) {
        endSession(store.sessionId, true).then(() => loadSessions());
      }
      setShowNotification(true);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('🍅 学习时段完成！', {
          body: `你完成了 ${store.totalSeconds / 60} 分钟的学习，继续加油！`,
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🏔️</text></svg>',
        });
      }
      setTimeout(() => setShowNotification(false), 5000);
    }
  }, [store.remainingSeconds, store.isRunning]);

  const handleStart = async () => {
    const totalMinutes = SESSION_TYPES.find(t => t.key === selectedType)?.minutes || 25;
    try {
      const session = await startSession(undefined, totalMinutes);
      store.start(totalMinutes, session.id);
    } catch {
      store.start(totalMinutes);
    }
  };

  const handleStop = async () => {
    if (store.sessionId) {
      await endSession(store.sessionId, store.remainingSeconds > 0);
      loadSessions();
    }
    store.stop();
  };

  const handleReset = () => {
    const totalMinutes = SESSION_TYPES.find(t => t.key === selectedType)?.minutes || 25;
    store.stop();
    store.setRemaining(totalMinutes * 60);
  };

  const totalSec = store.isRunning ? store.remainingSeconds : SESSION_TYPES.find(t => t.key === selectedType)!.minutes * 60;
  const displayMin = Math.floor(totalSec / 60);
  const displaySec = totalSec % 60;
  const progress = store.totalSeconds > 0 ? store.remainingSeconds / store.totalSeconds : 1;
  const circumference = 2 * Math.PI * 85;

  return (
    <div className="space-y-6 animate-in max-w-2xl mx-auto">
      {/* Timer Display */}
      <div className="flex flex-col items-center">
        <motion.div
          className="relative w-64 h-64 mt-8"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
            {/* Background ring */}
            <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="8" />
            {/* Progress ring */}
            <motion.circle
              cx="100" cy="100" r="85" fill="none"
              stroke={store.isRunning ? '#FF6B35' : '#00C853'}
              strokeWidth="8" strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: circumference * (1 - progress) }}
              transition={{ duration: 0.5 }}
            />
          </svg>

          {/* Center time */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              key={`${displayMin}:${displaySec}`}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className="text-5xl font-bold text-white tabular-nums tracking-wider"
            >
              {String(displayMin).padStart(2, '0')}:{String(displaySec).padStart(2, '0')}
            </motion.div>
            <div className="text-xs text-white/30 mt-2">
              {store.isRunning ? (store.isPaused ? '⏸️ 已暂停' : '▶️ 学习中...') : '准备开始'}
            </div>
          </div>
        </motion.div>

        {/* Session type selector */}
        <div className="flex gap-2 mt-6">
          {SESSION_TYPES.map(type => (
            <button
              key={type.key}
              onClick={() => { setSelectedType(type.key); if (!store.isRunning) store.setRemaining(type.minutes * 60); }}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                selectedType === type.key
                  ? 'bg-brand-orange/15 border border-brand-orange/40 text-brand-orange'
                  : 'bg-white/5 border border-white/10 text-white/40 hover:text-white/60'
              }`}
            >
              {type.label}
              <div className="text-[10px] opacity-50">{type.minutes}分</div>
            </button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex gap-4 mt-6">
          {!store.isRunning ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleStart}
              className="w-16 h-16 rounded-full bg-brand-orange flex items-center justify-center shadow-lg shadow-brand-orange/30 hover:bg-brand-orange/90 transition"
            >
              <Play size={26} className="text-white ml-1" />
            </motion.button>
          ) : (
            <>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => store.isPaused ? store.resume() : store.pause()}
                className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/15 transition"
              >
                {store.isPaused ? <Play size={22} className="text-white ml-0.5" /> : <Pause size={22} className="text-white" />}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleReset}
                className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition"
              >
                <RotateCcw size={22} className="text-white/60" />
              </motion.button>
            </>
          )}
        </div>
      </div>

      {/* Completion Toast */}
      {showNotification && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="glass p-4 text-center border border-brand-green/30"
        >
          <div className="text-2xl mb-1">🎉</div>
          <div className="text-white font-medium">学习时段完成！</div>
          <div className="text-xs text-white/30 mt-1">休息一下，然后继续加油</div>
        </motion.div>
      )}

      {/* Today's Sessions */}
      <div className="glass p-5">
        <h3 className="text-sm font-medium text-white/50 mb-4 flex items-center gap-2">
          <Clock size={14} /> 今日学习记录
        </h3>
        {sessions.length === 0 ? (
          <p className="text-sm text-white/20 text-center py-4">今天还没有学习记录，开始你的第一个番茄钟吧</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${s.completed ? 'bg-brand-green' : 'bg-white/20'}`} />
                  <span className="text-sm text-white/60">
                    {new Date(s.start_time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <span className="text-sm text-white/40">
                  {s.actual_minutes || s.planned_minutes} 分钟
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-white/5 flex justify-between">
              <span className="text-sm text-white/40">总计</span>
              <span className="text-sm font-bold text-white/80">{todayActual} 分钟</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
