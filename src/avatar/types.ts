export interface AvatarConfig {
  skin: string;
  eyes: string;
  eyeColor: string;
  brows: string;
  mouth: string;
  blush: boolean;
  freckles: boolean;
  hair: string;
  hairColor: string;
  top: string;
  topColor: string;
  bottom: string;
  bottomColor: string;
  shoes: string;
  shoesColor: string;
  hat: string;
  hatColor: string;
  glasses: string;
  earrings: string;
  necklace: string;
  bracelet: string;
  back: string;
  backColor: string;
  pet: string;
}

export const DEFAULT_AVATAR: AvatarConfig = {
  skin: '#eebb94',
  eyes: 'round',
  eyeColor: '#5b3a21',
  brows: 'soft',
  mouth: 'smile',
  blush: true,
  freckles: false,
  hair: 'short',
  hairColor: '#4a2f1f',
  top: 'tee',
  topColor: '#7c5cff',
  bottom: 'pants',
  bottomColor: '#3d5a80',
  shoes: 'sneakers',
  shoesColor: '#ff6b6b',
  hat: 'none',
  hatColor: '#ff6b6b',
  glasses: 'none',
  earrings: 'none',
  necklace: 'none',
  bracelet: 'none',
  back: 'none',
  backColor: '#e63946',
  pet: 'none',
};

export const withDefaults = (a?: Partial<AvatarConfig> | null): AvatarConfig => ({ ...DEFAULT_AVATAR, ...(a || {}) });
