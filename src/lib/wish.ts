import type { Reward, Theme } from './types';
import { itemById } from '../avatar/catalog';
import { bgById } from './themes';

export const WISH_MAX = 5;

export const SLOT_EMOJI: Record<string, string> = {
  hair: '💇', top: '👕', bottom: '👖', shoes: '👟', hat: '🎩', glasses: '🕶️', earrings: '💎', necklace: '📿',
  bracelet: '⌚', back: '🦋', pet: '🐾', eyes: '👀', mouth: '😄', brows: '🤨',
};

export interface WishInfo { id: string; name: string; emoji: string; cost: number; kind: 'item' | 'bg' | 'reward'; photo?: string | null }

export function wishInfo(id: string | undefined, rewards: Reward[]): WishInfo | null {
  if (!id) return null;
  if (id.startsWith('reward:')) {
    const r = rewards.find((x) => x.id === id.slice(7));
    return r ? { id, name: r.title, emoji: r.emoji, cost: r.cost, kind: 'reward', photo: r.photo_path } : null;
  }
  if (id.startsWith('bg:')) {
    const b = bgById(id.slice(3));
    return { id, name: `${b.name} background`, emoji: '🖼️', cost: b.price, kind: 'bg' };
  }
  const it = itemById(id);
  return it && !it.unlock ? { id, name: it.name, emoji: SLOT_EMOJI[it.slot] || '🎁', cost: it.price, kind: 'item' } : null;
}

/** The wish list, with the V1 single "saving for" goal folded in. */
export function getWishlist(theme: Theme): string[] {
  const list = [...(theme.wishlist || [])];
  if (theme.goalItem && !list.includes(theme.goalItem)) list.unshift(theme.goalItem);
  return list.slice(0, WISH_MAX);
}

export function withWishlist(theme: Theme, list: string[]): Theme {
  return { ...theme, wishlist: list.slice(0, WISH_MAX), goalItem: undefined };
}

/** Resolved wishes, skipping ones that no longer exist (e.g. a deleted prize) or are already owned. */
export function resolveWishes(theme: Theme, rewards: Reward[], owned?: Set<string>) {
  return getWishlist(theme)
    .filter((id) => !owned || id.startsWith('reward:') || !owned.has(id))
    .map((id) => wishInfo(id, rewards))
    .filter((w): w is WishInfo => !!w);
}
