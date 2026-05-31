import { create } from 'zustand';
import { fetchPlan, fetchTasks, fetchTodayTasks, fetchCheckins, postCheckin, fetchStreak, fetchCalendar } from '../api/client';

interface PlanState {
  plan: any | null;
  todayTasks: any | null;
  checkins: any | null;
  streak: any | null;
  calendar: any | null;
  loading: boolean;
  loadPlan: () => Promise<void>;
  loadToday: () => Promise<void>;
  loadCheckins: (date?: string) => Promise<void>;
  toggleCheckin: (taskId: number, date?: string) => Promise<any>;
  loadStreak: () => Promise<void>;
  loadCalendar: (month?: string) => Promise<void>;
}

export const usePlanStore = create<PlanState>((set) => ({
  plan: null,
  todayTasks: null,
  checkins: null,
  streak: null,
  calendar: null,
  loading: false,

  loadPlan: async () => {
    const plan = await fetchPlan();
    set({ plan });
  },

  loadToday: async () => {
    const todayTasks = await fetchTodayTasks();
    set({ todayTasks });
  },

  loadCheckins: async (date?: string) => {
    set({ loading: true });
    const checkins = await fetchCheckins(date);
    set({ checkins, loading: false });
  },

  toggleCheckin: async (taskId: number, date?: string) => {
    const result = await postCheckin(taskId, date);
    return result;
  },

  loadStreak: async () => {
    const streak = await fetchStreak();
    set({ streak });
  },

  loadCalendar: async (month?: string) => {
    const calendar = await fetchCalendar(month);
    set({ calendar });
  },
}));
