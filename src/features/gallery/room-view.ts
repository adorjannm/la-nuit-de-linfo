import { STATIONS } from '@/domain/constants';

export const ROOM_TARGETS = ['entrance', ...STATIONS, 'decision'] as const;
export type RoomTarget = (typeof ROOM_TARGETS)[number];

export const roomLabels: Record<RoomTarget, string> = {
  entrance: 'Entrance',
  past: 'Past',
  present: 'Present',
  future: 'Future',
  decision: 'Decision chamber',
};

export interface RoomLook {
  yaw: number;
  pitch: number;
}

export const DRAG_THRESHOLD = 6;
