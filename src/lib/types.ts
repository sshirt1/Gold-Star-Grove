import type { AvatarConfig } from '../avatar/types';

export type Size = 'small' | 'medium' | 'big';

export interface Theme {
  bg?: string; // background id from themes.ts, or 'photo'
  accent?: string;
  photoPath?: string; // storage path when bg === 'photo'
  goalItem?: string; // V1: single item the kid was saving for (migrated into wishlist)
  wishlist?: string[]; // up to 5 shop item / 'bg:' / 'reward:' ids, first = top wish
  sound?: boolean;
}

export interface Kid {
  id: string;
  parent_id: string;
  name: string;
  auth_user_id: string | null;
  login_username: string | null;
  avatar: Partial<AvatarConfig>;
  theme: Theme;
  math_level?: string | null;
  hebrew?: boolean;
  hebrew_translit?: boolean;
  /** Social skills practice is on. */
  social?: boolean;
  /** Drawing lessons are on. */
  drawing?: boolean;
  /** Keywords (Hebrew vocabulary lists) are on. */
  keywords?: boolean;
  created_at: string;
}

export interface Subject {
  id: string;
  kid_id: string;
  name: string;
  color: string;
  icon: string;
  sort_order: number;
}

export interface Step {
  id: string;
  assignment_id: string;
  title: string;
  done: boolean;
  sort_order: number;
}

export interface Assignment {
  id: string;
  kid_id: string;
  subject_id: string | null;
  title: string;
  notes: string;
  due_date: string; // YYYY-MM-DD
  size: Size;
  done: boolean;
  completed_at: string | null;
  completed_on: string | null;
  created_by: string;
  created_at: string;
  photo_path?: string | null;
  assignment_steps?: Step[];
}

export interface TimeSession {
  id: string;
  kid_id: string;
  assignment_id: string | null;
  started_at: string;
  ended_at: string | null;
  manual: boolean;
}

export interface LedgerEntry {
  id: string;
  kid_id: string;
  amount: number;
  reason: string;
  kind: 'earn' | 'bonus' | 'purchase' | 'reward' | 'refund' | 'adjust';
  assignment_id: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  decided_at?: string | null;
  decided_by?: string | null;
  note?: string | null;
  chore_id?: string | null;
  completion_id?: string | null;
  wallet?: 'both' | 'stars' | 'bucks';
  practice_id?: string | null;
}

/** A pending entry joined with what it was earned for (for the approval screen). */
export interface PendingEntry extends LedgerEntry {
  assignments?: { title: string; photo_path: string | null } | null;
  practice_attempts?: Omit<PracticeAttempt, 'details'> | null;
  chore_completions?: { photo_path: string | null } | null;
}

export interface Reward {
  id: string;
  parent_id: string;
  kid_id: string | null;
  title: string;
  emoji: string;
  cost: number;
  active: boolean;
  photo_path?: string | null;
  photo_paths?: string[];
}

export interface Redemption {
  id: string;
  kid_id: string;
  reward_id: string | null;
  title: string;
  emoji: string;
  cost: number;
  status: 'requested' | 'approved' | 'denied';
  created_at: string;
  decided_at?: string | null;
  decided_by?: string | null;
}

export interface CompleteResult {
  awards: { reason: string; amount: number }[];
  allDone: boolean;
  streak: number;
}

export const SIZE_POINTS: Record<Size, number> = { small: 5, medium: 10, big: 25 };
export const SIZE_LABEL: Record<Size, string> = { small: 'Quick', medium: 'Medium', big: 'Big' };

export type ChoreRepeat = 'once' | 'daily' | 'weekdays' | 'weekly';

export interface Chore {
  id: string;
  kid_id: string;
  title: string;
  icon: string;
  stars: number;
  repeat: ChoreRepeat;
  weekdays: number[]; // 0 = Sunday
  due_date: string | null;
  photo_required: boolean;
  /** Timed chore: minutes on the countdown (null = a normal chore). */
  timer_minutes: number | null;
  active: boolean;
  created_by: 'parent' | 'kid';
  created_by_user: string | null;
  sort_order: number;
  created_at: string;
}

export interface ChoreCompletion {
  id: string;
  chore_id: string;
  kid_id: string;
  period_key: string;
  completed_on: string;
  completed_at: string;
  photo_path: string | null;
}

export interface PrizeRequest {
  id: string;
  kid_id: string;
  title: string;
  note: string;
  suggested_cost: number;
  photo_path: string | null;
  status: 'pending' | 'approved' | 'declined';
  final_cost: number | null;
  reward_id: string | null;
  decided_by: string | null;
  parent_note: string | null;
  created_at: string;
  decided_at: string | null;
}

export interface FamilyParent { id: string; display_name: string; is_owner: boolean; is_me: boolean }

export interface ChoreResult extends CompleteResult { completionId: string }

export interface PracticeAttempt {
  id: string;
  kid_id: string;
  level: string;
  topic: string;
  mode: 'quiz' | 'challenge';
  difficulty?: string | null;
  score: number;
  total: number;
  passed: boolean;
  seconds: number;
  details?: unknown;
  done_on: string;
  created_at: string;
}

export interface PracticeLearned { kid_id: string; topic: string; difficulty: string; done_at: string }
export interface VoiceRecording { family_id: string; word_key: string; path: string; updated_at: string }

export interface PracticeMedal { kid_id: string; topic: string; medal: 'bronze' | 'silver' | 'gold'; earned_at: string }

export interface PracticeResult {
  id: string; awards: { reason: string; amount: number; medal?: string }[]; passed: boolean; capped: boolean;
  /** 100 = full stars, 50 = half stars, 0 = no quiz stars left today in this subject. */
  rate?: number;
  /** The subject's daily star limit stopped this quiz's stars. */
  subject_done?: boolean;
}
