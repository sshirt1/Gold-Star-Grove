import { createClient } from '@supabase/supabase-js';
import { supabase, SUPABASE_URL, SUPABASE_KEY, kidEmail } from './supabase';
import type {
  Assignment, Chore, ChoreCompletion, ChoreResult, CompleteResult, FamilyParent, Kid, LedgerEntry, PendingEntry,
  PracticeAttempt, PracticeLearned, PracticeMedal, VoiceRecording, PracticeResult, PrizeRequest, Redemption, Reward, Size, Step, Subject, Theme, TimeSession,
} from './types';
import type { AvatarConfig } from '../avatar/types';
import { addDays, todayStr } from './dates';
import * as pv from './preview';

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

export async function signUpParent(email: string, password: string, name: string, inviteCode?: string) {
  const data: Record<string, string> = { role: 'parent', name };
  if (inviteCode?.trim()) data.invite_code = inviteCode.trim().toUpperCase();
  const res = await supabase.auth.signUp({ email, password, options: { data } });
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
  if (pv.isPreview(kidId)) return pv.previewLedger();
  return check(await supabase.from('point_ledger').select('*').eq('kid_id', kidId).order('created_at', { ascending: false }));
}

export async function listPendingLedger(): Promise<PendingEntry[]> {
  return check(
    await supabase.from('point_ledger')
      .select('*, assignments(title, photo_path), chore_completions(photo_path), practice_attempts(id, kid_id, level, topic, mode, difficulty, score, total, passed, seconds, done_on, created_at)')
      .eq('status', 'pending').order('created_at'),
  );
}

/** Recent star activity for every kid in the family (newest first). */
export async function listRecentLedger(days = 30): Promise<LedgerEntry[]> {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  return check(
    await supabase.from('point_ledger').select('*').gte('created_at', since).order('created_at', { ascending: false }).limit(300),
  );
}

export async function decidePoints(ids: string[], approve: boolean, note?: string) {
  check(await supabase.rpc('review_points', { p_ids: ids, p_approve: approve, p_note: note ?? null }));
}

export async function setPendingAmount(id: string, amount: number) {
  check(await supabase.rpc('set_pending_amount', { p_id: id, p_amount: amount }));
}

/** Add or remove stars on a task after approval (shows as its own history line). */
export async function adjustTaskPoints(kidId: string, amount: number, reason: string, link: { assignment?: string; chore?: string }) {
  check(await supabase.rpc('adjust_task_points', {
    p_kid: kidId, p_amount: amount, p_reason: reason, p_assignment: link.assignment ?? null, p_chore: link.chore ?? null,
  }));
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
  if (r.photo_paths) r.photo_path = r.photo_paths[0] ?? null;
  else if (r.photo_path === undefined) delete r.photo_path;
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

// ---------------- Family (more than one parent) ----------------

/** The family owner's id: kids and prizes belong to it. */
export async function myFamily(): Promise<string> {
  return check(await supabase.rpc('my_family'));
}

export async function createInvite(email?: string): Promise<string> {
  return check(await supabase.rpc('create_invite', { p_email: email?.trim() || null }));
}

export async function joinFamily(code: string) {
  check(await supabase.rpc('join_family', { p_code: code.trim().toUpperCase() }));
}

/** Joins a family that invited this parent's email address. Returns true if it did. */
export async function claimEmailInvite(): Promise<boolean> {
  return check(await supabase.rpc('claim_email_invite'));
}

export async function familyParents(): Promise<FamilyParent[]> {
  return check(await supabase.rpc('family_parents'));
}

/** id → name for every parent in the family (for "Approved by …"). */
export async function familyNames(): Promise<Record<string, string>> {
  const rows = check(await supabase.rpc('family_names')) as { id: string; display_name: string }[];
  return Object.fromEntries(rows.map((r) => [r.id, r.display_name]));
}

export async function removeParent(memberId: string) {
  check(await supabase.rpc('remove_parent', { p_member: memberId }));
}

export async function setDisplayName(name: string) {
  check(await supabase.rpc('set_display_name', { p_name: name.trim() }));
}

// ---------------- Chores ----------------

export async function listChores(kidId?: string): Promise<Chore[]> {
  let q = supabase.from('chores').select('*').order('sort_order').order('created_at');
  if (kidId) q = q.eq('kid_id', kidId);
  return check(await q);
}

export type ChoreInput = Pick<Chore, 'title' | 'icon' | 'stars' | 'repeat' | 'weekdays' | 'due_date' | 'photo_required' | 'timer_minutes'>;

export async function addChore(kidId: string, c: ChoreInput, createdBy: 'parent' | 'kid'): Promise<Chore> {
  return check(await supabase.from('chores').insert({ kid_id: kidId, ...c, created_by: createdBy }).select().single());
}

export async function updateChore(id: string, fields: Partial<Chore>) {
  check(await supabase.from('chores').update(fields).eq('id', id));
}

export async function deleteChore(id: string) {
  check(await supabase.from('chores').delete().eq('id', id));
}

export async function listChoreCompletions(kidId?: string, sinceDays = 120): Promise<ChoreCompletion[]> {
  let q = supabase.from('chore_completions').select('*').gte('completed_on', addDays(todayStr(), -sinceDays)).order('completed_at');
  if (kidId) q = q.eq('kid_id', kidId);
  return check(await q);
}

export async function completeChore(choreId: string, photoPath?: string | null): Promise<ChoreResult> {
  return check(await supabase.rpc('complete_chore', { p_chore: choreId, p_today: todayStr(), p_photo: photoPath ?? null }));
}

export async function uncompleteChore(completionId: string) {
  check(await supabase.rpc('uncomplete_chore', { p_completion: completionId }));
}

// ---------------- Prize requests ----------------

export async function listPrizeRequests(kidId?: string): Promise<PrizeRequest[]> {
  let q = supabase.from('prize_requests').select('*').order('created_at', { ascending: false });
  if (kidId) q = q.eq('kid_id', kidId);
  return check(await q);
}

export async function requestPrize(kidId: string, r: { title: string; note: string; suggested_cost: number; photo_path: string | null }) {
  check(await supabase.from('prize_requests').insert({ kid_id: kidId, ...r }));
}

export async function decidePrizeRequest(id: string, approve: boolean, cost: number | null, note: string) {
  check(await supabase.rpc('decide_prize_request', { p_id: id, p_approve: approve, p_cost: cost, p_note: note }));
}

// ---------------- Photos (proof, prizes, requests) ----------------

/** Shrinks a camera photo before upload so it stays quick on phones. */
async function shrink(file: File, max = 1280): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82));
    return blob || file;
  } catch {
    return file;
  }
}

/** folder is a kid id, or `family/<family id>` for prize photos. */
export async function uploadPhoto(folder: string, file: File, label = 'photo'): Promise<string> {
  const blob = await shrink(file);
  const path = `${folder}/${label}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
  const res = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' });
  if (res.error) throw new Error(friendly(res.error.message));
  return path;
}

const urlCache = new Map<string, { url: string; at: number }>();
export async function photoUrl(path: string): Promise<string | null> {
  const hit = urlCache.get(path);
  if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.url;
  const res = await supabase.storage.from('photos').createSignedUrl(path, 60 * 60 * 24);
  const url = res.data?.signedUrl ?? null;
  if (url) urlCache.set(path, { url, at: Date.now() });
  return url;
}

export async function setAssignmentPhoto(id: string, path: string | null) {
  check(await supabase.from('assignments').update({ photo_path: path }).eq('id', id));
}

// ---------------- V3: wallets, math practice ----------------

export async function familySettings(): Promise<{ two_wallets: boolean }> {
  return check(await supabase.rpc('family_settings'));
}

/** Whether this kid's family uses two wallets (works for kid logins too). */
export async function kidTwoWallets(kidId: string): Promise<boolean> {
  return check(await supabase.rpc('family_two_wallets', { k: kidId }));
}

export async function setTwoWallets(on: boolean) {
  check(await supabase.rpc('set_two_wallets', { p_on: on }));
}

export async function setMathLevel(kidId: string, level: string | null) {
  check(await supabase.from('kids').update({ math_level: level }).eq('id', kidId));
}

export async function listPractice(kidId: string, sinceDays = 365): Promise<PracticeAttempt[]> {
  if (pv.isPreview(kidId)) return pv.previewAttempts();
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString();
  return check(
    await supabase.from('practice_attempts').select('id, kid_id, level, topic, mode, difficulty, score, total, passed, seconds, done_on, created_at')
      .eq('kid_id', kidId).gte('created_at', since).order('created_at', { ascending: false }),
  );
}

export async function getPracticeAttempt(id: string): Promise<PracticeAttempt> {
  if (id.startsWith('pv-')) return pv.previewAttempt(id);
  return check(await supabase.from('practice_attempts').select('*').eq('id', id).single());
}

export async function listMedals(kidId: string): Promise<PracticeMedal[]> {
  if (pv.isPreview(kidId)) return pv.previewMedals();
  return check(await supabase.from('practice_medals').select('*').eq('kid_id', kidId));
}

export async function finishPractice(kidId: string, r: {
  level: string; topic: string; topicName: string; mode: 'quiz' | 'challenge'; score: number; total: number; seconds: number; details: unknown;
}): Promise<PracticeResult> {
  if (pv.isPreview(kidId)) return pv.simFinishPractice(r);
  return check(await supabase.rpc('finish_practice', {
    p_kid: kidId, p_level: r.level, p_topic: r.topic, p_mode: r.mode, p_score: r.score, p_total: r.total,
    p_seconds: Math.round(r.seconds), p_details: r.details, p_today: todayStr(), p_topic_name: r.topicName,
  }));
}

/** After accepting a kid's prize idea, attach photos to the prize it became. */
export async function setRewardPhotos(rewardId: string, paths: string[]) {
  check(await supabase.from('rewards').update({ photo_paths: paths, photo_path: paths[0] ?? null }).eq('id', rewardId));
}

export async function getPrizeRequest(id: string): Promise<PrizeRequest> {
  return check(await supabase.from('prize_requests').select('*').eq('id', id).single());
}

// ---------------- Hebrew ----------------
export async function setKidHebrew(kidId: string, patch: { hebrew?: boolean; hebrew_translit?: boolean; social?: boolean; drawing?: boolean; keywords?: boolean }) {
  check(await supabase.from('kids').update(patch).eq('id', kidId));
}

export async function listLearned(kidId: string): Promise<PracticeLearned[]> {
  if (pv.isPreview(kidId)) return pv.previewLearned();
  return check(await supabase.from('practice_learned').select('*').eq('kid_id', kidId));
}

/** Hear & Learn finished: returns stars awarded (2 the first time, else 0). */
export async function finishLearn(kidId: string, topic: string, difficulty: string, topicName: string): Promise<number> {
  if (pv.isPreview(kidId)) return pv.simFinishLearn(topic, difficulty, topicName);
  return check(await supabase.rpc('finish_learn', { p_kid: kidId, p_topic: topic, p_difficulty: difficulty, p_topic_name: topicName }));
}

export async function finishLang(kidId: string, r: {
  lang: string; topic: string; topicName: string; difficulty: string; score: number; total: number; seconds: number; details: unknown;
}): Promise<PracticeResult> {
  if (pv.isPreview(kidId)) return pv.simFinishLang(r);
  return check(await supabase.rpc('finish_lang', {
    p_kid: kidId, p_lang: r.lang, p_topic: r.topic, p_difficulty: r.difficulty, p_score: r.score, p_total: r.total,
    p_seconds: Math.round(r.seconds), p_details: r.details, p_today: todayStr(), p_topic_name: r.topicName,
  }));
}

// ---------------- Keywords ----------------
/** Keywords quiz: +5 stars (pending approval) every time every word is right on the first try. */
export async function finishKeywords(kidId: string, r: {
  topic: string; topicName: string; score: number; total: number; seconds: number; details: unknown;
}): Promise<PracticeResult> {
  if (pv.isPreview(kidId)) return pv.simFinishKeywords(r);
  return check(await supabase.rpc('finish_keywords', {
    p_kid: kidId, p_topic: r.topic, p_topic_name: r.topicName, p_score: r.score, p_total: r.total,
    p_seconds: Math.round(r.seconds), p_details: r.details, p_today: todayStr(),
  }));
}

// ---------------- Drawing ----------------
export async function finishDraw(kidId: string, r: {
  topic: string; topicName: string; difficulty: string; score: number; total: number; seconds: number; details: unknown;
}): Promise<PracticeResult> {
  if (pv.isPreview(kidId)) return pv.simFinishDraw(r);
  return check(await supabase.rpc('finish_draw', {
    p_kid: kidId, p_topic: r.topic, p_difficulty: r.difficulty, p_topic_name: r.topicName, p_score: r.score, p_total: r.total,
    p_seconds: Math.round(r.seconds), p_details: r.details, p_today: todayStr(),
  }));
}

/** A kid's saved drawings, newest first (with their strokes). */
export async function listDrawings(kidId: string, limit = 60): Promise<PracticeAttempt[]> {
  if (pv.isPreview(kidId)) return pv.previewAttempts().filter((a) => a.level === 'draw').slice(0, limit).map((a) => pv.previewAttempt(a.id));
  return check(
    await supabase.from('practice_attempts').select('*').eq('kid_id', kidId).eq('level', 'draw')
      .order('created_at', { ascending: false }).limit(limit),
  );
}

export async function listVoices(): Promise<VoiceRecording[]> {
  return check(await supabase.from('voice_recordings').select('*'));
}

const voiceCache = new Map<string, { url: string; at: number }>();
export async function voiceUrl(path: string): Promise<string | null> {
  const hit = voiceCache.get(path);
  if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.url;
  const res = await supabase.storage.from('voices').createSignedUrl(path, 60 * 60 * 24);
  const url = res.data?.signedUrl ?? null;
  if (url) voiceCache.set(path, { url, at: Date.now() });
  return url;
}

/** Saves a parent's recording of a word, replacing any older one. */
export async function saveVoice(familyId: string, wordKey: string, blob: Blob, userId: string) {
  const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
  const path = `${familyId}/${wordKey.replace(/[^a-z0-9]+/gi, '-')}-${Date.now()}.${ext}`;
  const up = await supabase.storage.from('voices').upload(path, blob, { contentType: blob.type || 'audio/webm' });
  if (up.error) throw new Error(friendly(up.error.message));
  const old = check(await supabase.from('voice_recordings').select('path').eq('family_id', familyId).eq('word_key', wordKey)) as { path: string }[];
  check(await supabase.from('voice_recordings').upsert({ family_id: familyId, word_key: wordKey, path, recorded_by: userId, updated_at: new Date().toISOString() }));
  if (old[0]?.path) await supabase.storage.from('voices').remove([old[0].path]);
  return path;
}

export async function deleteVoice(familyId: string, wordKey: string, path: string) {
  check(await supabase.from('voice_recordings').delete().eq('family_id', familyId).eq('word_key', wordKey));
  await supabase.storage.from('voices').remove([path]);
}

/** Signed links for many recordings at once: path → url */
export async function voiceUrls(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const res = await supabase.storage.from('voices').createSignedUrls(paths, 60 * 60 * 24);
  const out: Record<string, string> = {};
  for (const r of res.data || []) if (r.signedUrl && r.path) out[r.path] = r.signedUrl;
  return out;
}
