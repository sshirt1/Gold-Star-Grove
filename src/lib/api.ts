import { createClient } from '@supabase/supabase-js';
import { supabase, SUPABASE_URL, SUPABASE_KEY, kidEmail } from './supabase';
import type {
  Assignment, CompleteResult, Kid, LedgerEntry, Redemption, Reward, Size, Step, Subject, Theme, TimeSession,
} from './types';
import type { AvatarConfig } from '../avatar/types';
import { addDays, todayStr } from './dates';

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(friendly(res.error.message));
  return res.data as T;
}

function friendly(msg: string) {
  if (/Invalid login credentials/i.test(msg)) return 'That email/username or password doesn\'t match.';
  if (/Email not confirmed/i.test(msg)) return 'Please confirm your email first (check your inbox).';
  if (/User already registered/i.test(msg)) return 'An account with that email already exists. Try signing in.';
  if (/relation .* does not exist|Could not find the table/i.test(msg))
    return 'The database isn\'t set up yet. Run supabase/schema.sql in the Supabase SQL editor.';
  return msg;
}

// ---------------- Auth ----------------

export async function signUpParent(email: string, password: string, name: string) {
  const res = await supabase.auth.signUp({ email, password, options: { data: { role: 'parent', name } } });
  if (res.error) throw new Error(friendly(res.error.message));
  return res.data;
}

export async function signIn(emailOrUsername: string, password: string) {
  const email = emailOrUsername.includes('@') ? emailOrUsername.trim() : kidEmail(emailOrUsername);
  const res = await supabase.auth.signInWithPassword({ email, password });
  if (res.error) throw new Error(friendly(res.error.message));
  return res.data;
}

export async function signOut() {
  await supabase.auth.signOut();
}

/** Re-checks the parent's password without changing who is signed in. */
export async function verifyParentPassword(email: string, password: string) {
  const temp = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: 'gsg-verify' },
  });
  const res = await temp.auth.signInWithPassword({ email, password });
  if (res.error) return false;
  await temp.auth.signOut({ scope: 'local' });
  return true;
}

export async function ensureParentRow(userId: string, name: string) {
  const existing = check(await supabase.from('parents').select('id').eq('id', userId).maybeSingle());
  if (!existing) check(await supabase.from('parents').insert({ id: userId, display_name: name }));
}

// ---------------- Kids ----------------

export async function listKids(): Promise<Kid[]> {
  return check(await supabase.from('kids').select('*').order('created_at'));
}

export async function getKidForLogin(userId: string): Promise<Kid | null> {
  return check(await supabase.from('kids').select('*').eq('auth_user_id', userId).maybeSingle());
}

export async function createKid(parentId: string, name: string, avatar: Partial<AvatarConfig>): Promise<Kid> {
  return check(
    await supabase.from('kids').insert({ parent_id: parentId, name, avatar, theme: { bg: 'sky', sound: true } }).select().single(),
  );
}

export async function updateKid(id: string, fields: Partial<Pick<Kid, 'name'>>) {
  check(await supabase.from('kids').update(fields).eq('id', id));
}

export async function deleteKid(id: string) {
  check(await supabase.from('kids').delete().eq('id', id));
}

export async function saveLook(kidId: string, avatar: Partial<AvatarConfig> | null, theme: Theme | null) {
  check(await supabase.rpc('save_kid_look', { p_kid: kidId, p_avatar: avatar, p_theme: theme }));
}

export async function setPin(kidId: string, pin: string) {
  check(await supabase.rpc('set_kid_pin', { p_kid: kidId, p_pin: pin }));
}

export async function hasPin(kidId: string): Promise<boolean> {
  return check(await supabase.rpc('kid_has_pin', { p_kid: kidId }));
}

export async function verifyPin(kidId: string, pin: string): Promise<boolean> {
  return check(await supabase.rpc('verify_kid_pin', { p_kid: kidId, p_pin: pin }));
}

/** Creates a separate username + password login for a kid (for their own device). */
export async function createKidLogin(kidId: string, username: string, password: string) {
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9_.-]{3,20}$/.test(clean)) throw new Error('Username: 3–20 letters, numbers, dots, dashes or underscores.');
  if (password.length < 6) throw new Error('Password needs at least 6 characters.');
  const free = check(await supabase.rpc('username_available', { p_username: clean }));
  if (!free) throw new Error('That username is taken. Try another.');
  const temp = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: 'gsg-kid-signup' },
  });
  const res = await temp.auth.signUp({ email: kidEmail(clean), password, options: { data: { role: 'kid' } } });
  if (res.error) throw new Error(friendly(res.error.message));
  if (!res.data.user) throw new Error('Could not create the login.');
  if (!res.data.session) {
    throw new Error(
      'Supabase wants to email-confirm this login. Turn off "Confirm email" in Supabase → Authentication → Sign In / Providers → Email, then try again.',
    );
  }
  await temp.auth.signOut({ scope: 'local' });
  check(await supabase.rpc('link_kid_login', { p_kid: kidId, p_user: res.data.user.id, p_username: clean }));
}

// ---------------- Subjects ----------------

export async function listSubjects(kidId: string): Promise<Subject[]> {
  return check(await supabase.from('subjects').select('*').eq('kid_id', kidId).order('sort_order').order('created_at'));
}

export async function addSubject(kidId: string, s: Pick<Subject, 'name' | 'color' | 'icon'>, sort: number) {
  return check(await supabase.from('subjects').insert({ kid_id: kidId, ...s, sort_order: sort }).select().single()) as Subject;
}

export async function updateSubject(id: string, fields: Partial<Subject>) {
  check(await supabase.from('subjects').update(fields).eq('id', id));
}

export async function deleteSubject(id: string) {
  check(await supabase.from('subjects').delete().eq('id', id));
}

// ---------------- Assignments ----------------

/** All unfinished assignments, plus finished ones from the last 120 days. */
export async function listAssignments(kidId: string): Promise<Assignment[]> {
  const since = addDays(todayStr(), -120);
  const rows = check(
    await supabase
      .from('assignments')
      .select('*, assignment_steps(*)')
      .eq('kid_id', kidId)
      .or(`done.eq.false,completed_on.gte.${since}`)
      .order('due_date'),
  ) as Assignment[];
  rows.forEach((a) => a.assignment_steps?.sort((x, y) => x.sort_order - y.sort_order));
  return rows;
}

export interface AssignmentInput {
  subject_id: string | null;
  title: string;
  notes: string;
  due_date: string;
  size: Size;
  steps: string[];
}

export async function addAssignment(kidId: string, input: AssignmentInput, createdBy: 'kid' | 'parent') {
  const { steps, ...rest } = input;
  const a = check(
    await supabase.from('assignments').insert({ kid_id: kidId, ...rest, created_by: createdBy }).select().single(),
  ) as Assignment;
  const clean = steps.map((s) => s.trim()).filter(Boolean);
  if (clean.length) {
    check(
      await supabase.from('assignment_steps').insert(clean.map((title, i) => ({ assignment_id: a.id, title, sort_order: i }))),
    );
  }
  return a;
}

export async function updateAssignment(id: string, fields: Partial<Omit<AssignmentInput, 'steps'>>) {
  check(await supabase.from('assignments').update(fields).eq('id', id));
}

export async function deleteAssignment(id: string) {
  check(await supabase.from('assignments').delete().eq('id', id));
}

export async function completeAssignment(id: string): Promise<CompleteResult> {
  return check(await supabase.rpc('complete_assignment', { p_assignment: id, p_today: todayStr() }));
}

export async function uncompleteAssignment(id: string) {
  check(await supabase.rpc('uncomplete_assignment', { p_assignment: id }));
}

export async function addStep(assignmentId: string, title: string, sort: number): Promise<Step> {
  return check(
    await supabase.from('assignment_steps').insert({ assignment_id: assignmentId, title, sort_order: sort }).select().single(),
  );
}

export async function setStepDone(id: string, done: boolean) {
  check(await supabase.from('assignment_steps').update({ done }).eq('id', id));
}

export async function deleteStep(id: string) {
  check(await supabase.from('assignment_steps').delete().eq('id', id));
}

// ---------------- Timer ----------------

export async function listSessions(kidId: string, sinceDays = 120): Promise<TimeSession[]> {
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString();
  return check(
    await supabase.from('time_sessions').select('*').eq('kid_id', kidId).gte('started_at', since).order('started_at'),
  );
}

export async function startSession(kidId: string, assignmentId: string): Promise<TimeSession> {
  // only one timer runs at a time
  check(await supabase.from('time_sessions').update({ ended_at: new Date().toISOString() }).eq('kid_id', kidId).is('ended_at', null));
  return check(
    await supabase.from('time_sessions').insert({ kid_id: kidId, assignment_id: assignmentId }).select().single(),
  );
}

export async function stopSession(id: string) {
  check(await supabase.from('time_sessions').update({ ended_at: new Date().toISOString() }).eq('id', id));
}

export async function addManualSession(kidId: string, assignmentId: string | null, start: Date, minutes: number) {
  const end = new Date(start.getTime() + minutes * 60000);
  check(
    await supabase.from('time_sessions').insert({
      kid_id: kidId, assignment_id: assignmentId, started_at: start.toISOString(), ended_at: end.toISOString(), manual: true,
    }),
  );
}

export async function updateSession(id: string, started_at: string, ended_at: string) {
  check(await supabase.from('time_sessions').update({ started_at, ended_at, manual: true }).eq('id', id));
}

export async function deleteSession(id: string) {
  check(await supabase.from('time_sessions').delete().eq('id', id));
}

// ---------------- Points, shop & prizes ----------------

export async function listLedger(kidId: string): Promise<LedgerEntry[]> {
  return check(await supabase.from('point_ledger').select('*').eq('kid_id', kidId).order('created_at', { ascending: false }));
}

export async function listPendingLedger(): Promise<LedgerEntry[]> {
  return check(await supabase.from('point_ledger').select('*').eq('status', 'pending').order('created_at'));
}

export async function decidePoints(ids: string[], approve: boolean) {
  check(await supabase.rpc('decide_points', { p_ids: ids, p_approve: approve }));
}

export async function adjustPoints(kidId: string, amount: number, reason: string) {
  check(await supabase.rpc('adjust_points', { p_kid: kidId, p_amount: amount, p_reason: reason }));
}

export async function listOwned(kidId: string): Promise<string[]> {
  const rows = check(await supabase.from('owned_items').select('item_id').eq('kid_id', kidId)) as { item_id: string }[];
  return rows.map((r) => r.item_id);
}

export async function buyItem(kidId: string, itemId: string, cost: number) {
  check(await supabase.rpc('buy_item', { p_kid: kidId, p_item: itemId, p_cost: cost }));
}

export async function grantItems(kidId: string, items: string[]) {
  if (items.length) check(await supabase.rpc('grant_items', { p_kid: kidId, p_items: items }));
}

export async function listRewards(): Promise<Reward[]> {
  return check(await supabase.from('rewards').select('*').order('cost'));
}

export async function saveReward(r: Partial<Reward> & { parent_id: string }) {
  if (r.id) check(await supabase.from('rewards').update(r).eq('id', r.id));
  else check(await supabase.from('rewards').insert(r));
}

export async function deleteReward(id: string) {
  check(await supabase.from('rewards').delete().eq('id', id));
}

export async function requestReward(kidId: string, rewardId: string) {
  check(await supabase.rpc('request_reward', { p_kid: kidId, p_reward: rewardId }));
}

export async function listRedemptions(kidId?: string): Promise<Redemption[]> {
  let q = supabase.from('redemptions').select('*').order('created_at', { ascending: false });
  if (kidId) q = q.eq('kid_id', kidId);
  return check(await q);
}

export async function decideReward(id: string, approve: boolean) {
  check(await supabase.rpc('decide_reward', { p_redemption: id, p_approve: approve }));
}

// ---------------- Background photos ----------------

export async function uploadBackground(kidId: string, file: File): Promise<string> {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  const path = `${kidId}/bg-${Date.now()}.${ext}`;
  const res = await supabase.storage.from('backgrounds').upload(path, file, { upsert: true, contentType: file.type });
  if (res.error) throw new Error(friendly(res.error.message));
  return path;
}

export async function backgroundUrl(path: string): Promise<string | null> {
  const res = await supabase.storage.from('backgrounds').createSignedUrl(path, 60 * 60 * 24 * 7);
  return res.data?.signedUrl ?? null;
}
