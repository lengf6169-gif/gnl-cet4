import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// ── Dashboard ──
export const fetchDashboard = () => api.get('/dashboard').then(r => r.data);

// ── Tasks & Plan ──
export const fetchPlan = () => api.get('/plan').then(r => r.data);
export const fetchTasks = (day?: number) => api.get('/tasks', { params: day ? { day } : {} }).then(r => r.data);
export const fetchTodayTasks = () => api.get('/tasks/today').then(r => r.data);

// ── Check-ins ──
export const fetchCheckins = (date?: string) => api.get('/checkins', { params: date ? { date } : {} }).then(r => r.data);
export const postCheckin = (taskId: number, checkDate?: string) =>
  api.post('/checkins', { task_id: taskId, check_date: checkDate }).then(r => r.data);
export const fetchStreak = () => api.get('/checkins/streak').then(r => r.data);
export const fetchCalendar = (month?: string) => api.get('/checkins/calendar', { params: month ? { month } : {} }).then(r => r.data);

// ── Study Sessions ──
export const startSession = (taskId?: number, plannedMinutes?: number) =>
  api.post('/sessions', { task_id: taskId, planned_minutes: plannedMinutes }).then(r => r.data);
export const endSession = (id: number, completed: boolean, notes?: string) =>
  api.put(`/sessions/${id}`, { end_time: new Date().toISOString(), completed, notes }).then(r => r.data);
export const fetchSessions = (from?: string, to?: string) =>
  api.get('/sessions', { params: { from, to } }).then(r => r.data);
export const fetchTodaySessions = () => api.get('/sessions/today').then(r => r.data);

// ── Resources ──
export const fetchResources = (module?: string, year?: string, type?: string) =>
  api.get('/resources', { params: { module, year, type } }).then(r => r.data);
export const fetchResourceDetail = (id: number) => api.get(`/resources/${id}`).then(r => r.data);

// ── Mock Results ──
export const fetchMockResults = () => api.get('/mock-results').then(r => r.data);
export const postMockResult = (data: {
  exam_date: string; listening_score: number; reading_score: number;
  writing_score: number; translation_score: number; notes?: string;
}) => api.post('/mock-results', data).then(r => r.data);

// ── Vocabulary ──
export const fetchVocabToday = () => api.get('/vocabulary/today').then(r => r.data);
export const reviewWord = (wordId: number) => api.put('/vocabulary/review', { word_id: wordId }).then(r => r.data);
export const masterWord = (wordId: number) => api.put('/vocabulary/master', { word_id: wordId }).then(r => r.data);
export const fetchVocabAll = (params?: { category?: string; search?: string; page?: number }) =>
  api.get('/vocabulary/all', { params }).then(r => r.data);
export const fetchVocabStats = () => api.get('/vocabulary/stats').then(r => r.data);
