import { create } from 'zustand';

interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  sessionType: 'pomodoro' | 'deep' | 'custom';
  sessionId: number | null;
  start: (totalMinutes: number, sessionId?: number) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  tick: () => void;
  setRemaining: (seconds: number) => void;
}

export const useTimerStore = create<TimerState>((set, get) => ({
  isRunning: false,
  isPaused: false,
  totalSeconds: 25 * 60,
  remainingSeconds: 25 * 60,
  sessionType: 'pomodoro',
  sessionId: null,

  start: (totalMinutes: number, sessionId?: number) => {
    const seconds = totalMinutes * 60;
    set({
      isRunning: true,
      isPaused: false,
      totalSeconds: seconds,
      remainingSeconds: seconds,
      sessionId: sessionId || null,
    });
  },

  pause: () => set({ isPaused: true }),
  resume: () => set({ isPaused: false }),
  stop: () => set({ isRunning: false, isPaused: false, remainingSeconds: 0 }),

  tick: () => {
    const { remainingSeconds, isRunning, isPaused } = get();
    if (!isRunning || isPaused) return;
    const newRemaining = remainingSeconds - 1;
    if (newRemaining <= 0) {
      set({ remainingSeconds: 0, isRunning: false });
    } else {
      set({ remainingSeconds: newRemaining });
    }
  },

  setRemaining: (seconds: number) => set({ remainingSeconds: seconds }),
}));
