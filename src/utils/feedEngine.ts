import type { AttributeType, FeedConfig, FeedResult, PetState, PetStage } from '../types/pet';
import { clamp } from './decayEngine';

export const FEED_CONFIGS: Record<AttributeType, FeedConfig> = {
  fire: {
    type: 'fire',
    name: '熔岩晶核',
    satietyGain: 18,
    mutationFactor: 2.5,
    dailyLimit: 3,
  },
  ice: {
    type: 'ice',
    name: '霜寒凝露',
    satietyGain: 22,
    mutationFactor: 1.8,
    dailyLimit: 3,
  },
  psy: {
    type: 'psy',
    name: '灵能脉动',
    satietyGain: 15,
    mutationFactor: 3.2,
    dailyLimit: 3,
  },
};

export const EVOLUTION_MUTATION_THRESHOLD = 25;

export const STAGE_NAMES: Record<PetStage, string> = {
  0: '基因胚芽',
  1: '幼生体',
  2: '成长体',
  3: '成熟体',
  4: '究极体',
};

export const ATTRIBUTE_NAMES: Record<AttributeType, string> = {
  fire: '火焰',
  ice: '冰霜',
  psy: '灵能',
};

export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function determineDominantAttribute(
  fireExp: number,
  iceExp: number,
  psyExp: number
): AttributeType | null {
  const total = fireExp + iceExp + psyExp;
  if (total < 30) return null;

  const others: Record<AttributeType, number> = {
    fire: iceExp + psyExp,
    ice: fireExp + psyExp,
    psy: fireExp + iceExp,
  };

  const exps: Array<{ attr: AttributeType; value: number }> = [
    { attr: 'fire', value: fireExp },
    { attr: 'ice', value: iceExp },
    { attr: 'psy', value: psyExp },
  ];

  exps.sort((a, b) => b.value - a.value);
  const highest = exps[0];

  if (highest.value >= others[highest.attr] * 1.5) {
    return highest.attr;
  }

  return null;
}

export function canEvolve(stage: PetStage, mutation: number, dominant: AttributeType | null): boolean {
  if (stage >= 4) return false;
  if (!dominant) return false;
  return mutation >= (stage + 1) * EVOLUTION_MUTATION_THRESHOLD;
}

export function feedPet(
  pet: PetState,
  feedType: AttributeType
): { updated: PetState; result: FeedResult } {
  const config = FEED_CONFIGS[feedType];
  const previousStage = pet.stage;

  const baseSatiety = clamp(pet.satiety + config.satietyGain, 0, 100);
  const satietyFactor = baseSatiety / 100;
  const randomFactor = randomBetween(0.8, 1.2);
  const mutationGain = config.mutationFactor * satietyFactor * randomFactor;

  let fireExp = pet.fireExp;
  let iceExp = pet.iceExp;
  let psyExp = pet.psyExp;
  const expGain = 10;

  if (feedType === 'fire') fireExp += expGain;
  if (feedType === 'ice') iceExp += expGain;
  if (feedType === 'psy') psyExp += expGain;

  const newMutation = clamp(pet.mutation + mutationGain, 0, 100);
  const prevDominant = pet.dominantAttribute;
  const newDominant = determineDominantAttribute(fireExp, iceExp, psyExp);
  const attributeChanged = prevDominant !== newDominant;

  let newStage = pet.stage;
  if (canEvolve(pet.stage, newMutation, newDominant)) {
    newStage = (pet.stage + 1) as PetStage;
  }

  const updated: PetState = {
    ...pet,
    satiety: baseSatiety,
    mutation: newMutation,
    fireExp,
    iceExp,
    psyExp,
    dominantAttribute: newDominant,
    stage: newStage,
    feedCountToday: pet.feedCountToday + 1,
    lastFeedDate: new Date().toISOString().split('T')[0],
    lastUpdateTime: Date.now(),
  };

  const result: FeedResult = {
    satietyGain: baseSatiety - pet.satiety,
    mutationGain,
    expGain,
    evolved: newStage !== previousStage,
    previousStage,
    newStage,
    attributeChanged,
    newDominant,
  };

  return { updated, result };
}

export function getDailyFeedRemaining(pet: PetState): number {
  const today = new Date().toISOString().split('T')[0];
  if (pet.lastFeedDate !== today) {
    return 9;
  }
  return Math.max(0, 9 - pet.feedCountToday);
}

export function getRemainingByAttribute(pet: PetState, attr: AttributeType): number {
  const config = FEED_CONFIGS[attr];
  const today = new Date().toISOString().split('T')[0];
  if (pet.lastFeedDate !== today) {
    return config.dailyLimit;
  }
  return config.dailyLimit;
}
