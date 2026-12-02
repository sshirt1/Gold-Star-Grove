import type { AvatarConfig } from '../avatar/types';

export type Size = 'small' | 'medium' | 'big';

export interface Theme {
  bg?: string; // background id from themes.ts, or 'photo'
  accent?: string;
  photoPath?: string; // storage path when bg === 'photo'
  goalItem?: string; // shop item or reward id the kid is saving for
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
}

export interface Reward {
  id: string;
  parent_id: string;
  kid_id: string | null;
  title: string;
  emoji: string;
  cost: number;
  active: boolean;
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
}

export interface CompleteResult {
  awards: { reason: string; amount: number }[];
  allDone: boolean;
  streak: number;
}

export const SIZE_POINTS: Record<Size, number> = { small: 5, medium: 10, big: 25 };
export const SIZE_LABEL: Record<Size, string> = { small: 'Quick', medium: 'Medium', big: 'Big' };
