import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface TaskDef {
  day_number: number; phase: number;
  module: 'listening'|'reading'|'writing'|'translation'|'vocabulary'|'mock_exam'|'review'|'preparation';
  title: string; description: string; planned_minutes: number; sort_order: number;
  is_weekend_only: 0|1;
}

const raw = readFileSync(join(__dirname, 'plan.json'), 'utf-8');
export const TASKS: TaskDef[] = JSON.parse(raw);
