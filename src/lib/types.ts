export type TimeSlot =
  | '4:30pm'
  | '5:00pm'
  | '5:30pm'
  | '6:00pm'
  | '6:30pm'
  | '7:00pm'
  | '7:30pm'
  | '8:00pm'
  | '8:30pm'
  | '9:00pm'
  | '9:30pm';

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
