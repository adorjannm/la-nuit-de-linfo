/**
 * Data behind the Health gallery's interactive installations (H1–H4) and the room's wearable
 * dashboard. Pure and deterministic, server-safe. Everything numeric here is SIMULATED for
 * teaching and is labelled so wherever it is shown; the facts the text relies on are sourced in
 * `src/content/sources/health.ts`. Nothing here is a weight, score or recommendation.
 */
import type { ExhibitId, PipelineStageId } from '@/content/exhibits/health';
import { healthPipeline } from '@/content/exhibits/health';

/** The pipeline stages an exhibit appears at, in pipeline order. */
export function pipelineStagesFor(exhibitId: ExhibitId): PipelineStageId[] {
  return healthPipeline.stages
    .filter((stage) => stage.links.some((link) => link.exhibitId === exhibitId))
    .map((stage) => stage.id);
}

// ── H1: treatment or routine use? ─────────────────────────────────────────────────────────────

export type AntibioticUse = 'treatment' | 'restricted' | 'routine';

export const ANTIBIOTIC_USE_LABELS: Record<AntibioticUse, string> = {
  treatment: 'Necessary treatment',
  restricted: 'Restricted use',
  routine: 'Routine, non-essential use',
};

export interface AntibioticScenario {
  id: string;
  text: string;
  answer: AntibioticUse;
  explanation: string;
}

/** Situations on a farm, classified as EU rules have treated them since 2022. */
export const ANTIBIOTIC_SCENARIOS: readonly AntibioticScenario[] = [
  {
    id: 'sick-cow',
    text: 'A veterinarian diagnoses a bacterial infection in a cow and prescribes an antibiotic for it.',
    answer: 'treatment',
    explanation: 'Treating a sick animal on a veterinarian’s prescription is necessary care. It is not part of the path weighed in this gallery.',
  },
  {
    id: 'growth-feed',
    text: 'An antibiotic is mixed into all the feed to help healthy pigs grow faster.',
    answer: 'routine',
    explanation: 'Using antibiotics to promote growth has been banned in EU animal feed since 2006 and ended for medically important antimicrobials in the United States.',
  },
  {
    id: 'flock-prevention',
    text: 'Every chick in a healthy flock gets antibiotics in its drinking water, just in case.',
    answer: 'routine',
    explanation: 'Preventive use in groups of animals with no disease present is routine use. EU rules have banned it since 28 January 2022.',
  },
  {
    id: 'group-outbreak',
    text: 'Infection is confirmed in part of a group, and a veterinarian treats the whole group to stop it spreading.',
    answer: 'restricted',
    explanation: 'This is metaphylaxis. EU rules restrict it rather than ban it: it remains possible under strict conditions.',
  },
];

// ── H2: what can each research method show? ──────────────────────────────────────────────────

export interface ResearchMethod {
  id: string;
  name: string;
  /** In vitro, in silico, in vivo or in people. */
  setting: string;
  shows: string;
  limits: string;
  stage: PipelineStageId;
}

/** A neutral comparison: every method answers some questions and not others. */
export const RESEARCH_METHODS: readonly ResearchMethod[] = [
  {
    id: 'cell-culture',
    name: 'Cell cultures',
    setting: 'In vitro: cells grown in a dish',
    shows: 'How one type of human or animal cell responds to a substance, quickly and in large numbers.',
    limits: 'One cell type at a time, without blood flow, an immune system or the way a whole body processes a medicine.',
    stage: 'preclinical',
  },
  {
    id: 'organoid',
    name: 'Organoids and organ models',
    setting: 'In vitro: small 3D tissues grown from human cells',
    shows: 'Features of a human organ, such as liver or gut tissue, including some toxic effects.',
    limits: 'Model one organ rather than the interplay between organs, and each use must be validated before regulators rely on it.',
    stage: 'preclinical',
  },
  {
    id: 'computer-model',
    name: 'Computer models',
    setting: 'In silico: calculations and AI models',
    shows: 'Predictions of how a molecule might behave or harm, drawn from existing data.',
    limits: 'Only as reliable as the data they learn from; predictions must be checked against experiments.',
    stage: 'preclinical',
  },
  {
    id: 'animal-study',
    name: 'Animal studies',
    setting: 'In vivo: living animals',
    shows: 'Effects in a whole living body, with circulation, metabolism and an immune system.',
    limits: 'Cause animal suffering, and other species do not always respond as people do.',
    stage: 'preclinical',
  },
  {
    id: 'clinical-trial',
    name: 'Clinical trials',
    setting: 'In people, with consent',
    shows: 'Safety and benefit in people, step by step from small Phase 1 studies to large Phase 3 studies.',
    limits: 'Can start only after preclinical evidence that serious harm is unlikely.',
    stage: 'clinical',
  },
];

// ── H3: a simulated week on a wearable ───────────────────────────────────────────────────────

export type WearableMetric = 'heart-rate' | 'activity' | 'sleep' | 'alerts';

export interface WearableReading {
  id: WearableMetric;
  label: string;
  /** Consumer wellness feature, or a feature that must be authorised as a medical device. */
  status: 'wellness' | 'medical';
  statusNote: string;
  limits: string;
}

export const WEARABLE_READINGS: readonly WearableReading[] = [
  {
    id: 'heart-rate',
    label: 'Heart rate',
    status: 'wellness',
    statusNote: 'Consumer wellness feature: it encourages a healthy lifestyle and does not diagnose.',
    limits: 'Optical sensors are less accurate during movement: in one study, error during activity was on average 30% higher than at rest.',
  },
  {
    id: 'activity',
    label: 'Activity',
    status: 'wellness',
    statusNote: 'Consumer wellness feature: counts steps and active minutes to encourage movement.',
    limits: 'Counts are estimates from motion sensors and vary between devices.',
  },
  {
    id: 'sleep',
    label: 'Sleep',
    status: 'wellness',
    statusNote: 'Consumer wellness feature: estimates sleep from movement and heart rate.',
    limits: 'An estimate, not a sleep study in a clinic.',
  },
  {
    id: 'alerts',
    label: 'Rhythm alerts',
    status: 'medical',
    statusNote: 'Medical-device feature: in the US, irregular-rhythm notifications and ECG apps need FDA authorisation, as granted to a smartwatch feature in 2018.',
    limits: 'An alert is a prompt to see a clinician, not a diagnosis: in the Apple Heart Study, 84% of notifications checked against an ECG patch matched atrial fibrillation.',
  },
];

/** Simulated resting-to-active heart rate every 30 minutes over one day (48 samples, bpm). */
export function simulatedHeartRate(): number[] {
  return Array.from({ length: 48 }, (_, index) => {
    const hour = index / 2;
    const asleep = hour < 6.5 || hour >= 23;
    const base = asleep ? 54 + 3 * Math.sin(index * 0.9) : 68 + 6 * Math.sin(index * 0.55);
    // A 45-minute run at 18:00, and a walk to work at 8:30.
    const exercise = hour >= 18 && hour < 18.75 ? 72 : hour >= 8.5 && hour < 9 ? 22 : 0;
    return Math.round(base + exercise);
  });
}

/** Simulated steps per day over one week, Monday first. */
export const SIMULATED_STEPS: readonly number[] = [6400, 8200, 5100, 9800, 7300, 12100, 4200];

/** Simulated sleep for one night, in minutes per stage. */
export const SIMULATED_SLEEP: readonly { stage: string; minutes: number }[] = [
  { stage: 'Awake', minutes: 28 },
  { stage: 'Light', minutes: 232 },
  { stage: 'Deep', minutes: 74 },
  { stage: 'REM', minutes: 96 },
];

/** A plain-language summary of the simulated heart-rate day, for screen readers. */
export function describeHeartRate(samples: readonly number[]): string {
  const low = Math.min(...samples);
  const high = Math.max(...samples);
  return `Simulated day: heart rate between ${low} and ${high} beats per minute, lowest during sleep and highest during an evening run.`;
}

/** What a simulated week of wearable data reveals about its wearer, beyond the numbers. */
export const DATA_TRAIL: readonly string[] = [
  'When you fall asleep and wake up, every day',
  'When you exercise, and for how long',
  'Your heart rate, sampled through day and night',
  'Unusual readings that may hint at a health condition',
];

// ── H4: how a personal cell therapy is made ──────────────────────────────────────────────────

export interface TherapyStep {
  id: string;
  title: string;
  text: string;
}

/** The journey of an autologous (the patient's own cells) therapy, as for CAR-T and Casgevy. */
export const THERAPY_STEPS: readonly TherapyStep[] = [
  {
    id: 'collect',
    title: 'Collect',
    text: 'Cells are collected from the patient: T cells for a CAR-T therapy, blood stem cells for Casgevy.',
  },
  {
    id: 'engineer',
    title: 'Engineer',
    text: 'In a specialised facility, the cells are genetically modified: given a new receptor that targets cancer cells, or edited with CRISPR-Cas9.',
  },
  {
    id: 'condition',
    title: 'Prepare the patient',
    text: 'Before Casgevy, the patient must undergo high-dose chemotherapy (myeloablative conditioning) to make room for the edited cells.',
  },
  {
    id: 'infuse',
    title: 'Give back',
    text: 'The modified cells are infused into the same patient. Each dose is made for one person only.',
  },
  {
    id: 'access',
    title: 'Pay and reach',
    text: 'Treatment is given in specialised centres, and its high cost is difficult for some public payers to cover, so access differs between patients and countries.',
  },
];
