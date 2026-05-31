// ── CET-4 App — 共享类型定义 ──

export type ModuleType = 'listening' | 'reading' | 'writing' | 'translation' | 'vocabulary' | 'mock_exam' | 'review' | 'preparation';
export type CheckInStatus = 'pending' | 'completed' | 'skipped';
export type ResourceType = 'exam_paper' | 'technique';
export type ContentType = 'text' | 'markdown' | 'json';

// ── Task & Plan ──
export interface Task {
  id: number;
  day_number: number;
  phase: number;
  module: ModuleType;
  title: string;
  description: string;
  planned_minutes: number;
  sort_order: number;
  is_weekend_only: number;
  created_at: string;
}

export interface CheckIn {
  id: number;
  task_id: number;
  check_date: string;
  status: CheckInStatus;
  completed_at: string | null;
  notes: string;
  task_title?: string;
  task_module?: ModuleType;
  task_planned_minutes?: number;
}

export interface DailyCheckInSummary {
  date: string;
  day_number: number;
  checkins: CheckIn[];
  completed_count: number;
  total_count: number;
  all_completed: boolean;
}

export interface StreakData {
  current_streak: number;
  longest_streak: number;
  today_completed: boolean;
  total_completed_days: number;
  total_days_elapsed: number;
}

export interface CalendarDay {
  date: string;
  day_number: number;
  status: 'completed' | 'partial' | 'pending';
  completion_pct: number;
}

export interface CalendarData {
  month: string;
  days: CalendarDay[];
}

export interface PhaseSummary {
  phase: number;
  label: string;
  days: string;
  days_detail: DaySummary[];
}

export interface DaySummary {
  day_number: number;
  total_minutes: number;
  task_count: number;
  modules: ModuleType[];
}

export interface PlanOverview {
  phases: PhaseSummary[];
  total_days: number;
  total_hours: number;
}

// ── Study Sessions ──
export interface StudySession {
  id: number;
  task_id: number | null;
  task_title?: string;
  start_time: string;
  end_time: string | null;
  planned_minutes: number;
  actual_minutes: number | null;
  completed: number;
  notes: string;
}

export interface DailyStudyTime {
  sessions: StudySession[];
  today_actual_minutes: number;
  today_planned_minutes: number;
  remaining_minutes: number;
}

export interface SessionListResponse {
  sessions: StudySession[];
  total_actual_minutes: number;
  total_planned_minutes: number;
  completion_rate: number;
}

// ── Resources ──
export interface Resource {
  id: number;
  module: string;
  year: number;
  exam_month: string | null;
  title: string;
  type: ResourceType;
  has_audio: number;
  file_path: string | null;
  created_at: string;
}

export interface ResourceContent {
  id: number;
  resource_id: number;
  section: string;
  title: string;
  content_type: ContentType;
  content: string;
  sort_order: number;
  audio_path: string | null;
}

export interface ResourceDetail extends Resource {
  contents: ResourceContent[];
}

export interface ResourceListResponse {
  resources: Resource[];
  modules: string[];
  years: number[];
}

// ── Mock Results ──
export interface MockResult {
  id: number;
  exam_date: string;
  listening_score: number;
  reading_score: number;
  writing_score: number;
  translation_score: number;
  total_score: number;
  notes: string;
  created_at: string;
}

export interface MockTrend {
  listening: number[];
  reading: number[];
  writing_translation: number[];
  total: number[];
  dates: string[];
}

export interface MockResultsResponse {
  results: MockResult[];
  trend: MockTrend;
  latest_total: number | null;
  pass_probability: number | null;
}

export interface CreateMockResult {
  exam_date: string;
  listening_score: number;
  reading_score: number;
  writing_score: number;
  translation_score: number;
  notes?: string;
}

// ── Dashboard ──
export interface DashboardData {
  current_day: number;
  current_phase: number;
  phase_label: string;
  today: {
    date: string;
    day_number: number;
    completed_tasks: number;
    total_tasks: number;
    completion_pct: number;
    is_weekend: boolean;
  };
  streak: {
    current: number;
    longest: number;
  };
  study_time: {
    today_minutes: number;
    total_minutes: number;
    avg_daily_minutes: number;
  };
  mock: {
    latest_total: number | null;
    pass_probability: number | null;
    mock_count: number;
    next_mock_day: number;
  };
  overall_progress: {
    days_completed: number;
    days_total: number;
    completion_pct: number;
    tasks_completed: number;
    tasks_total: number;
  };
}

// ── User Settings ──
export interface UserSettings {
  id: number;
  start_date: string;
  target_score: number;
  baseline_listening: number;
  baseline_reading: number;
  baseline_writing: number;
  baseline_total: number;
  daily_goal_hours: number;
}
