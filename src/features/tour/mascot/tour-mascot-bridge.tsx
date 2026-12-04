'use client';

import { useEffect } from 'react';
import type { TourHint } from '@/domain/types';
import { emitCuratorEvent, registerCuratorAction } from '@/features/aura/events';
import { TOPICS, getItem } from '../content';
import { TOPIC_IDS, type RoomId, type TopicId, type TourLocation } from '../contracts';
import { getWaypoint, isGateOpen, isTopicRoom } from '../layout';
import { useTourStore, type TourStore } from '../state/tour-store';

/** How long the visitor may stand still before AURA suggests a next step. */
export const IDLE_MS = 45_000;

const GOTO_ACTION = 'tour:take-me-there';
const DECISION_ACTION = 'tour:show-the-four';

function emit(hint: TourHint): void {
  emitCuratorEvent({ type: 'tour-hint', hint });
}

function topicName(topic: TopicId): string {
  return TOPICS[topic].name;
}

function listNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Slots of the room's four exhibits the visitor has not stood in front of yet. */
function unseenSlots(topic: TopicId, seen: readonly string[]): number[] {
  return TOPICS[topic].items.filter((item) => !seen.includes(item.id)).map((item) => item.slot);
}

function distance(room: RoomId, from: string, to: string): number {
  const a = getWaypoint(room, from)?.position;
  const b = getWaypoint(room, to)?.position;
  if (!a || !b) return Number.POSITIVE_INFINITY;
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

/** The first line AURA says on entering a room for the first time. */
function roomHint(room: RoomId): TourHint {
  if (isTopicRoom(room)) {
    const topic = TOPICS[room];
    return {
      id: `room-${room}`,
      level: 'tip',
      title: topic.name,
      text: `${topic.motto} Look at all four exhibits: the gate opens once you erase one of them.`,
    };
  }
  if (room === 'hall') {
    return {
      id: 'room-hall',
      level: 'tip',
      title: 'Reading the Hall of Tomorrow',
      text: 'Cyan light is the 2046 on record. Amber is yours, shaped by what you erased. Where they part, your choices changed the future.',
    };
  }
  if (room === 'shop') {
    return {
      id: 'room-shop',
      level: 'tip',
      title: 'Before you leave',
      text: 'The guestbook on the right keeps a word from you for the next visitors.',
      action: { label: 'Take me to the guestbook', actionId: GOTO_ACTION },
    };
  }
  return {
    id: 'room-entrance',
    level: 'tip',
    title: 'I am AURA, your guide',
    text: 'Select a glowing marker to walk there. I will speak up when it saves you a mistake.',
    action: { label: 'Take me there', actionId: GOTO_ACTION },
  };
}

/**
 * Tells AURA, the museum's mascot, what happens in the tour: it watches the tour store and
 * emits curator events. AURA decides what to show from the visitor's frequency setting.
 */
export function TourMascotBridge() {
  useEffect(() => {
    let target: TourLocation | null = null;
    const greeted = new Set<RoomId>();
    const warnedGates = new Set<RoomId>();
    let idleTimer: ReturnType<typeof setTimeout> | undefined;
    let moves = 0;

    const goto = (to: TourLocation | null) => {
      target = to;
    };

    const unregisterGoto = registerCuratorAction(GOTO_ACTION, () => {
      if (target) useTourStore.getState().requestMove(target);
    });
    const unregisterDecision = registerCuratorAction(DECISION_ACTION, () => {
      useTourStore.getState().openOverlay('decision');
    });

    const onIdle = () => {
      const state = useTourStore.getState();
      if (!state.started || state.travel || state.overlay) return;
      const { room, waypoint } = state.location;
      if (!isTopicRoom(room)) {
        if (room === 'entrance' && waypoint !== 'hologram') {
          goto({ room, waypoint: 'hologram' });
          emit({ ...roomHint('entrance'), id: 'idle-entrance', title: 'Not sure where to start?' });
        }
        return;
      }
      const unseen = unseenSlots(room, state.seenItems);
      if (unseen.length > 0 && state.deletions[room] === undefined) {
        const nearest = unseen
          .map((slot) => ({ slot, d: distance(room, waypoint, `item-${slot}`) }))
          .sort((a, b) => a.d - b.d)[0].slot;
        const item = TOPICS[room].items[nearest];
        goto({ room, waypoint: `item-${nearest}` });
        emit({
          id: `idle-${item.id}`,
          level: 'tip',
          title: 'A piece you have not seen',
          text: `“${item.title}” is the closest exhibit you have not looked at yet.`,
          action: { label: 'Take me there', actionId: GOTO_ACTION },
        });
        return;
      }
      if (waypoint === 'gate') return;
      goto({ room, waypoint: 'gate' });
      emit({
        id: `idle-gate-${room}`,
        level: 'tip',
        title: 'Ready for the gate',
        text: isGateOpen(room, state.deletions)
          ? 'You have made this room’s decision. The gate is open to the next gallery.'
          : 'You have seen all four exhibits. The decision waits at the gate.',
        action: { label: 'Take me there', actionId: GOTO_ACTION },
      });
    };

    const restartIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(onIdle, IDLE_MS);
    };

    const onArrive = (state: TourStore, previous: TourStore) => {
      const { room, waypoint } = state.location;
      if (room !== previous.location.room && !greeted.has(room)) {
        greeted.add(room);
        const hint = roomHint(room);
        if (room === 'shop') goto({ room, waypoint: 'guestbook' });
        if (room === 'entrance') goto({ room, waypoint: 'hologram' });
        emit(hint);
        return;
      }

      // Reaching the gate before seeing all four: the erasure is final, so name what is missing.
      if (waypoint === 'gate' && isTopicRoom(room) && state.deletions[room] === undefined && !warnedGates.has(room)) {
        const unseen = unseenSlots(room, state.seenItems);
        if (unseen.length > 0) {
          warnedGates.add(room);
          const item = TOPICS[room].items[unseen[0]];
          const others = unseen.length - 1;
          goto({ room, waypoint: `item-${unseen[0]}` });
          emit({
            id: `gate-${room}`,
            level: 'key',
            title: 'Before you decide',
            text: `You have not seen “${item.title}”${others > 0 ? ` and ${others} more` : ''}. Erasing is final, so look first.`,
            action: { label: 'Take me there', actionId: GOTO_ACTION },
          });
          return;
        }
      }

      // Clippy mode comments on every single move. That is the joke.
      moves += 1;
      const label = getWaypoint(room, waypoint)?.label ?? 'somewhere';
      emit({
        id: `move-${moves}`,
        level: 'chatter',
        title: 'It looks like you are walking!',
        text: `You are now at “${label}”. Would you like help with walking? I can also tell you about it again.`,
      });
    };

    const unsubscribe = useTourStore.subscribe((state, previous) => {
      if (!state.hydrated || !state.started) return;
      if (!previous.started && !greeted.has(state.location.room)) {
        greeted.add(state.location.room);
        if (state.location.room === 'entrance') {
          // The welcome is a key line: AURA greets every visitor, even in the Discreet setting.
          goto({ room: 'entrance', waypoint: 'hologram' });
          emit({
            id: 'welcome',
            level: 'key',
            title: 'Welcome to MUSEUM 2046',
            text: 'I’m AURA, your guide. I will walk ahead of you. Start at the hologram: it explains the visit.',
            action: { label: 'Take me there', actionId: GOTO_ACTION },
          });
        } else {
          emit(roomHint(state.location.room));
        }
      }
      if (state.location !== previous.location || state.travel !== previous.travel) restartIdle();
      if (state.location !== previous.location && !state.travel) onArrive(state, previous);

      // After an erasure: which other rooms will feel it, without numbers.
      if (state.deletions !== previous.deletions) {
        const topic = TOPIC_IDS.find((id) => state.deletions[id] !== undefined && previous.deletions[id] === undefined);
        const item = topic ? getItem(state.deletions[topic]) : undefined;
        if (topic && item) {
          const felt = (Object.keys(item.ripple) as TopicId[]).filter((id) => id !== topic && TOPIC_IDS.includes(id));
          emit({
            id: `erase-${item.id}`,
            level: 'tip',
            title: `“${item.title}” is gone`,
            text: felt.length
              ? `${listNames(felt.map(topicName))} will feel it too. You will see where in the Hall of Tomorrow.`
              : `The loss stays within ${topicName(topic)}. You will see it in the Hall of Tomorrow.`,
          });
        }
      }
    });

    // The store has no refusal event, so wrap `requestMove` to hear the sealed exit say no.
    const original = useTourStore.getState().requestMove;
    const requestMove: TourStore['requestMove'] = (to) => {
      const accepted = original(to);
      const state = useTourStore.getState();
      if (!accepted && to.waypoint === 'exit' && to.room === state.location.room && isTopicRoom(to.room) && !isGateOpen(to.room, state.deletions)) {
        emit({
          id: `sealed-${to.room}`,
          level: 'key',
          title: 'The gate stays sealed',
          text: `Each gallery lets you pass only once you erase one of its four exhibits. ${topicName(to.room)} is waiting for your choice.`,
          action: { label: 'Show me the four', actionId: DECISION_ACTION },
        });
      }
      return accepted;
    };
    useTourStore.setState({ requestMove });

    if (useTourStore.getState().started) restartIdle();

    return () => {
      clearTimeout(idleTimer);
      unsubscribe();
      unregisterGoto();
      unregisterDecision();
      if (useTourStore.getState().requestMove === requestMove) useTourStore.setState({ requestMove: original });
    };
  }, []);

  return null;
}
