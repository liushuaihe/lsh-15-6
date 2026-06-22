export type AttributeType = 'fire' | 'ice' | 'psy';

export type PetStage = 0 | 1 | 2 | 3 | 4;

export interface PetState {
  id: string;
  name: string;
  stage: PetStage;
  satiety: number;
  mutation: number;
  feedCountToday: number;
  lastFeedDate: string;
  lastUpdateTime: number;
  dominantAttribute: AttributeType | null;
  fireExp: number;
  iceExp: number;
  psyExp: number;
  createdAt: string;
  adversityTriggered: boolean;
}

export interface FeedConfig {
  type: AttributeType;
  name: string;
  satietyGain: number;
  mutationFactor: number;
  dailyLimit: number;
}

export interface DecaySegment {
  fromHour: number;
  toHour: number;
  ratePerHour: number;
  label: string;
}

export interface HourlySnapshot {
  hour: number;
  satiety: number;
  satietyDelta: number;
  mutationDelta: number;
  segmentLabel: string;
}

export interface OfflineSettlement {
  offlineHours: number;
  satietyDecay: number;
  mutationDelta: number;
  finalSatiety: number;
  finalMutation: number;
  snapshots: HourlySnapshot[];
  warnings: string[];
  adversityTriggered: boolean;
}

export interface FeedResult {
  satietyGain: number;
  mutationGain: number;
  expGain: number;
  evolved: boolean;
  previousStage: PetStage;
  newStage: PetStage;
  attributeChanged: boolean;
  newDominant: AttributeType | null;
}
