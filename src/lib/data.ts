import type { Player, Day, TimeSlot, ScheduledEvent } from './types';

export const DAYS: Day[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const DEFAULT_TIME_SLOTS: TimeSlot[] = [
  '4:30pm',
  '5:00pm',
  '5:30pm',
  '6:00pm',
  '6:30pm',
  '7:00pm',
  '7:30pm',
  '8:00pm',
  '8:30pm',
  '9:00pm',
  '9:30pm',
];

export const MOCK_PLAYERS: Omit<Player, 'availability'>[] = [
  { id: 'player1', name: 'ShadowStriker' },
  { id: 'player2', name: 'Vortex' },
  { id: 'player3', name: 'Nyx' },
  { id: 'player4', name: 'Rogue' },
  { id: 'player5', name: 'Blitz' },
  { id: 'player6', name: 'Cypher' },
];

export const CURRENT_USER_INFO: Omit<Player, 'availability'> = {
  id: 'currentUser',
  name: 'You',
};

export const DEFAULT_EVENTS: ScheduledEvent[] = [
  {
    id: 'default-tourney',
    day: 'Saturday',
    time: '4:30pm',
    type: 'Tournament',
    title: 'Weekly Tournament',
    minPlayers: 7,
  },
  {
    id: 'default-training',
    day: 'Sunday',
    time: '4:30pm',
    type: 'Training',
    title: 'Weekly Training',
    minPlayers: 7,
  },
];
