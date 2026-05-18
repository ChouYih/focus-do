const STORAGE_KEY = 'focus-do-data';
const AI_CONFIG_KEY = 'focus-do-ai-config';
const ENERGY_KEY = 'focus-do-energy';
const FREEZE_KEY = 'focus-do-freeze';

export interface AiConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}

export function getAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {
    baseURL: 'https://api.moonshot.cn/v1',
    apiKey: '',
    model: 'moonshot-v1-8k',
  };
}

export function saveAiConfig(config: AiConfig) {
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
}

export interface SubTask {
  id: string;
  content: string;
  completed: boolean;
}

export interface Task {
  id: string;
  content: string;
  ifThen: string;
  completed: boolean;
  failedReason?: string;
  energy: 'high' | 'low';
  pomodoros: number;
  reward?: string;
  subtasks: SubTask[];
}

export interface DayRecord {
  date: string;
  tasks: Task[];
  frozen?: boolean;
}

export const FAILED_REASONS = ['任务太大', '被中断', '刷手机', '太累', '忘记', '其他'] as const;

export type FailedReason = string;

export type EnergyState = 'high' | 'low';

export function getEnergyState(): EnergyState {
  try {
    const raw = localStorage.getItem(ENERGY_KEY);
    if (raw === 'high' || raw === 'low') return raw;
  } catch { /* ignore */ }
  return 'high';
}

export function setEnergyState(state: EnergyState) {
  localStorage.setItem(ENERGY_KEY, state);
}

export interface FreezeState {
  count: number;
  lastRefillWeek: string; // ISO week string like "2025-W20"
}

function getCurrentWeek(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getFullYear()}-W${weekNo}`;
}

export function getFreezeState(): FreezeState {
  try {
    const raw = localStorage.getItem(FREEZE_KEY);
    if (raw) {
      const state = JSON.parse(raw) as FreezeState;
      const currentWeek = getCurrentWeek();
      if (state.lastRefillWeek !== currentWeek) {
        return { count: 1, lastRefillWeek: currentWeek };
      }
      return state;
    }
  } catch { /* ignore */ }
  return { count: 1, lastRefillWeek: getCurrentWeek() };
}

export function useFreeze(): boolean {
  const state = getFreezeState();
  if (state.count > 0) {
    state.count--;
    localStorage.setItem(FREEZE_KEY, JSON.stringify(state));
    return true;
  }
  return false;
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function migrateTask(t: Partial<Task>): Task {
  return {
    id: t.id ?? crypto.randomUUID(),
    content: t.content ?? '',
    ifThen: t.ifThen ?? '',
    completed: t.completed ?? false,
    failedReason: t.failedReason,
    energy: (t.energy as 'high' | 'low') || 'high',
    pomodoros: t.pomodoros ?? 0,
    reward: t.reward,
    subtasks: (t.subtasks ?? []).map((s: Partial<SubTask>) => ({
      id: s.id ?? crypto.randomUUID(),
      content: s.content ?? '',
      completed: s.completed ?? false,
    })),
  };
}

function loadAll(): Record<string, DayRecord> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, DayRecord>;
      for (const date in parsed) {
        parsed[date].tasks = parsed[date].tasks.map(migrateTask);
      }
      return parsed;
    }
  } catch { /* ignore */ }
  return {};
}

function saveAll(data: Record<string, DayRecord>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getTodayRecord(): DayRecord {
  const all = loadAll();
  const today = getToday();
  if (all[today]) return all[today];
  return { date: today, tasks: [] };
}

export function saveTodayRecord(record: DayRecord) {
  const all = loadAll();
  all[record.date] = record;
  saveAll(all);
}

export function addTask(
  content: string,
  ifThen: string,
  energy: 'high' | 'low' = 'high',
  reward?: string,
  subtasks?: string[]
): Task {
  const record = getTodayRecord();
  const task: Task = {
    id: crypto.randomUUID(),
    content: content.trim(),
    ifThen: ifThen.trim(),
    completed: false,
    energy,
    pomodoros: 0,
    reward: reward?.trim(),
    subtasks: (subtasks ?? []).map((s) => ({
      id: crypto.randomUUID(),
      content: s.trim(),
      completed: false,
    })),
  };
  record.tasks.push(task);
  saveTodayRecord(record);
  return task;
}

export function toggleTask(id: string) {
  const record = getTodayRecord();
  const task = record.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    if (task.completed) {
      task.failedReason = undefined;
      task.subtasks.forEach(s => s.completed = true);
    }
    saveTodayRecord(record);
  }
}

export function toggleSubTask(taskId: string, subTaskId: string) {
  const record = getTodayRecord();
  const task = record.tasks.find(t => t.id === taskId);
  if (task) {
    const sub = task.subtasks.find(s => s.id === subTaskId);
    if (sub) {
      sub.completed = !sub.completed;
      task.completed = task.subtasks.length > 0 && task.subtasks.every(s => s.completed);
      if (task.completed) task.failedReason = undefined;
      saveTodayRecord(record);
    }
  }
}

export function setFailedReason(id: string, reason: FailedReason) {
  const record = getTodayRecord();
  const task = record.tasks.find(t => t.id === id);
  if (task && !task.completed) {
    task.failedReason = reason;
    saveTodayRecord(record);
  }
}

export function deleteTask(id: string) {
  const record = getTodayRecord();
  record.tasks = record.tasks.filter(t => t.id !== id);
  saveTodayRecord(record);
}

export function incrementPomodoro(id: string) {
  const record = getTodayRecord();
  const task = record.tasks.find(t => t.id === id);
  if (task) {
    task.pomodoros = (task.pomodoros || 0) + 1;
    saveTodayRecord(record);
  }
}

export function freezeToday(): boolean {
  if (!useFreeze()) return false;
  const record = getTodayRecord();
  record.frozen = true;
  saveTodayRecord(record);
  return true;
}

export function getStreak(): number {
  const all = loadAll();
  const dates = Object.keys(all).sort();
  if (dates.length === 0) return 0;

  let streak = 0;
  const today = getToday();
  let checkDate = new Date(today);

  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const record = all[dateStr];
    if (!record || record.tasks.length === 0) break;
    const allCompleted = record.tasks.every(t => t.completed) || !!record.frozen;
    if (!allCompleted) break;
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  return streak;
}

export function getHistory(days = 30): DayRecord[] {
  const all = loadAll();
  const result: DayRecord[] = [];
  const today = new Date(getToday());
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    result.push(all[dateStr] || { date: dateStr, tasks: [] });
  }
  return result;
}
