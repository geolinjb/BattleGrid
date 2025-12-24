export type TimeSlot = string;

export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export type Availability = {
  [key in Day]?: {
    [key in TimeSlot]?: boolean;
  };
};

export interface Player {
  id: string;
  name: string;
  availability: Availability;
}

export interface WeeklyAvailability {
  [playerId: string]: Availability;
}

export type EventType = 'Training' | 'Tournament';

export interface ScheduledEvent {
  id: string;
  day: Day;
  time: TimeSlot;
  type: EventType;
  title: string;
  minPlayers: number;
}
