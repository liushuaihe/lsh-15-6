import type { DecaySegment, HourlySnapshot } from '../types/pet';

export const DECAY_SEGMENTS: DecaySegment[] = [
  { fromHour: 0, toHour: 6, ratePerHour: 1.5, label: '轻度饥饿' },
  { fromHour: 6, toHour: 24, ratePerHour: 3.0, label: '中度饥饿' },
  { fromHour: 24, toHour: 72, ratePerHour: 5.0, label: '重度饥饿' },
  { fromHour: 72, toHour: Infinity, ratePerHour: 2.0, label: '极危饥饿' },
];

export const MUTATION_RULES = {
  wellFed: { minSatiety: 60, ratePerHour: 0.1 },
  normal: { minSatiety: 20, ratePerHour: 0 },
  starving: { minSatiety: 0, ratePerHour: -0.05 },
};

export const ADVERSITY_THRESHOLD_HOURS = 24;
export const ADVERSITY_MUTATION_BONUS = 5.0;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function getSegmentForHour(totalHours: number): DecaySegment {
  for (const segment of DECAY_SEGMENTS) {
    if (totalHours >= segment.fromHour && totalHours < segment.toHour) {
      return segment;
    }
  }
  return DECAY_SEGMENTS[DECAY_SEGMENTS.length - 1];
}

export function getMutationRateForSatiety(satiety: number): number {
  if (satiety >= MUTATION_RULES.wellFed.minSatiety) {
    return MUTATION_RULES.wellFed.ratePerHour;
  }
  if (satiety >= MUTATION_RULES.normal.minSatiety) {
    return MUTATION_RULES.normal.ratePerHour;
  }
  return MUTATION_RULES.starving.ratePerHour;
}

export interface DecayCalculationResult {
  finalSatiety: number;
  finalMutation: number;
  totalSatietyDecay: number;
  totalMutationDelta: number;
  snapshots: HourlySnapshot[];
  adversityTriggered: boolean;
  extremeHungerHours: number;
  warnings: string[];
}

export function calculateTimeDecay(
  initialSatiety: number,
  initialMutation: number,
  offlineHours: number,
  adversityAlreadyTriggered: boolean = false
): DecayCalculationResult {
  let currentSatiety = initialSatiety;
  let currentMutation = initialMutation;
  let totalSatietyDecay = 0;
  let totalMutationDelta = 0;
  let extremeHungerHours = 0;
  let adversityTriggered = false;
  const snapshots: HourlySnapshot[] = [];
  const warnings: string[] = [];

  const wholeHours = Math.floor(offlineHours);
  const fractionalHour = offlineHours - wholeHours;

  for (let h = 0; h < wholeHours; h++) {
    const segment = getSegmentForHour(h);
    const satietyDelta = segment.ratePerHour;
    const prevSatiety = currentSatiety;
    currentSatiety = clamp(currentSatiety - satietyDelta, 0, 100);
    const actualDecay = prevSatiety - currentSatiety;
    totalSatietyDecay += actualDecay;

    const mutationRate = getMutationRateForSatiety(currentSatiety);
    const mutationDelta = mutationRate;
    currentMutation = clamp(currentMutation + mutationDelta, 0, 100);
    totalMutationDelta += mutationDelta;

    if (h >= 72) {
      extremeHungerHours++;
    }

    snapshots.push({
      hour: h + 1,
      satiety: currentSatiety,
      satietyDelta: -actualDecay,
      mutationDelta,
      segmentLabel: segment.label,
    });
  }

  if (fractionalHour > 0) {
    const segment = getSegmentForHour(wholeHours);
    const satietyDelta = segment.ratePerHour * fractionalHour;
    const prevSatiety = currentSatiety;
    currentSatiety = clamp(currentSatiety - satietyDelta, 0, 100);
    const actualDecay = prevSatiety - currentSatiety;
    totalSatietyDecay += actualDecay;

    const mutationRate = getMutationRateForSatiety(currentSatiety);
    const mutationDelta = mutationRate * fractionalHour;
    currentMutation = clamp(currentMutation + mutationDelta, 0, 100);
    totalMutationDelta += mutationDelta;

    if (wholeHours >= 72) {
      extremeHungerHours += fractionalHour;
    }

    snapshots.push({
      hour: offlineHours,
      satiety: currentSatiety,
      satietyDelta: -actualDecay,
      mutationDelta,
      segmentLabel: segment.label,
    });
  }

  if (
    extremeHungerHours >= ADVERSITY_THRESHOLD_HOURS &&
    !adversityAlreadyTriggered
  ) {
    currentMutation = clamp(currentMutation + ADVERSITY_MUTATION_BONUS, 0, 100);
    totalMutationDelta += ADVERSITY_MUTATION_BONUS;
    adversityTriggered = true;
    warnings.push('⚡ 触发逆境突变：极危饥饿超过24小时，变异值+5');
  }

  if (currentSatiety < 10) {
    warnings.push('⚠️ 严重饥饿警告：饱食度已低于10%');
  } else if (currentSatiety < 20) {
    warnings.push('⚠️ 饥饿警告：饱食度已低于20%');
  }

  if (offlineHours >= 72) {
    warnings.push('⌛ 离线超过3天：建议尽快投喂恢复状态');
  }

  return {
    finalSatiety: currentSatiety,
    finalMutation: currentMutation,
    totalSatietyDecay,
    totalMutationDelta,
    snapshots,
    adversityTriggered,
    extremeHungerHours,
    warnings,
  };
}

export function formatDuration(hours: number): string {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes}分钟`;
  }
  if (hours < 24) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}小时${m}分钟` : `${h}小时`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = Math.round(hours - days * 24);
  return remainingHours > 0 ? `${days}天${remainingHours}小时` : `${days}天`;
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}
