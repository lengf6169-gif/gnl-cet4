import { create } from 'zustand';
import { fetchDashboard } from '../api/client';

interface DashboardState {
  data: any | null;
  loading: boolean;
  error: string | null;
  load: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  data: null,
  loading: false,
  error: null,
  load: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchDashboard();
      set({ data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },
}));
