'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { startOfWeek, endOfWeek, add, sub, format, eachDayOfInterval } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilityGrid } from './AvailabilityGrid';
import { HeatmapView } from './HeatmapView';
import { AiTools } from './AiTools';
import type { Player, Availability, WeeklyAvailability, ScheduledEvent, TimeSlot } from '@/lib/types';
import { MOCK_PLAYERS, CURRENT_USER_INFO, DAYS, DEFAULT_TIME_SLOTS, DEFAULT_EVENTS } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import { AdminTools } from './AdminTools';

const generateRandomAvailability = (timeSlots: TimeSlot[]): Availability => {
  const availability: Availability = {};
  for (const day of DAYS) {
    availability[day] = {};
    for (const time of timeSlots) {
      if (Math.random() > 0.5) {
        availability[day]![time] = true;
      }
    }
  }
  return availability;
};

// These functions now simulate storing and retrieving data by week.
// In a real app, this would interact with a database.
const getAvailabilityForWeek = (
  weekStartDate: Date,
  playerStore: React.MutableRefObject<Map<string, WeeklyAvailability>>,
  timeSlots: TimeSlot[]
) => {
  const weekKey = format(weekStartDate, 'yyyy-MM-dd');
  if (!playerStore.current.has(weekKey)) {
    const weeklyData: WeeklyAvailability = {};
    [...MOCK_PLAYERS, CURRENT_USER_INFO].forEach(p => {
      weeklyData[p.id] = generateRandomAvailability(timeSlots);
    });
    playerStore.current.set(weekKey, weeklyData);
  }
  return playerStore.current.get(weekKey)!;
};

const getEventsForWeek = (
  weekStartDate: Date,
  eventStore: React.MutableRefObject<Map<string, ScheduledEvent[]>>
) => {
    const weekKey = format(weekStartDate, 'yyyy-MM-dd');
    if (!eventStore.current.has(weekKey)) {
        eventStore.current.set(weekKey, [...DEFAULT_EVENTS.map(e => ({...e, id: `${e.id}-${weekKey}`}))]);
    }
    return eventStore.current.get(weekKey)!;
}


export function ScheduleManager() {
  const [isClient, setIsClient] = useState(false);
  const [weekStartDate, setWeekStartDate] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));

  // In a real app, this would be a database. We use a ref to persist data across re-renders.
  const availabilityStore = React.useRef(new Map<string, WeeklyAvailability>());
  const eventStore = React.useRef(new Map<string, ScheduledEvent[]>());

  const [players, setPlayers] = useState<Player[]>([]);
  const [currentUser, setCurrentUser] = useState<Player | null>(null);
  const [events, setEvents] = useState<ScheduledEvent[]>([]);

  const timeSlots = useMemo(() => {
    const allTimes = new Set<TimeSlot>(DEFAULT_TIME_SLOTS);
    events.forEach(event => allTimes.add(event.time));
    
    // Simple sort for time strings like "6:00pm", "10:00am", etc.
    return Array.from(allTimes).sort((a, b) => {
      const aIsAm = a.includes('am');
      const bIsAm = b.includes('am');
      const aHour = parseInt(a.split(':')[0]);
      const bHour = parseInt(b.split(':')[0]);

      let a24 = aHour;
      if (!aIsAm && aHour !== 12) a24 += 12;
      if (aIsAm && aHour === 12) a24 = 0;

      let b24 = bHour;
      if (!bIsAm && bHour !== 12) b24 += 12;
      if (bIsAm && bHour === 12) b24 = 0;

      if (a24 !== b24) return a24 - b24;

      const aMinute = parseInt(a.split(':')[1] || '0');
      const bMinute = parseInt(b.split(':')[1] || '0');
      return aMinute - bMinute;
    });
  }, [events]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadWeekData = useCallback((date: Date) => {
    const weeklyEvents = getEventsForWeek(date, eventStore);
    
    // We get the timeslots based on the events for that week
    const currentWeekTimeSlots = [...new Set([...DEFAULT_TIME_SLOTS, ...weeklyEvents.map(e => e.time)])];

    const weeklyData = getAvailabilityForWeek(date, availabilityStore, currentWeekTimeSlots);
    
    const initialPlayers = MOCK_PLAYERS.map(p => ({
      ...p,
      availability: weeklyData[p.id] || {},
    }));
    
    const currentUserData = {
      ...CURRENT_USER_INFO,
      availability: weeklyData[CURRENT_USER_INFO.id] || {},
    };

    setPlayers(initialPlayers);
    setCurrentUser(currentUserData);
    setEvents(weeklyEvents);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    loadWeekData(weekStartDate);
  }, [weekStartDate, isClient, loadWeekData]);

  const handleAvailabilityChange = (newAvailability: Availability) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, availability: newAvailability };
      setCurrentUser(updatedUser);

      const weekKey = format(weekStartDate, 'yyyy-MM-dd');
      const weeklyData = availabilityStore.current.get(weekKey) || {};
      weeklyData[currentUser.id] = newAvailability;
      availabilityStore.current.set(weekKey, weeklyData);

      setPlayers(prevPlayers => prevPlayers.map(p => p.id === currentUser.id ? updatedUser : p));
    }
  };

  const handleCopyPreviousWeek = () => {
    if (!currentUser) return;
    const previousWeekStartDate = sub(weekStartDate, { weeks: 1 });
    
    const prevWeekEvents = getEventsForWeek(previousWeekStartDate, eventStore);
    const prevWeekTimeSlots = [...new Set([...DEFAULT_TIME_SLOTS, ...prevWeekEvents.map(e => e.time)])];
    
    const weeklyData = getAvailabilityForWeek(previousWeekStartDate, availabilityStore, prevWeekTimeSlots);
    const previousAvailability = weeklyData[currentUser.id];

    if (previousAvailability) {
        handleAvailabilityChange(previousAvailability);
    }
  };
  
  const goToPreviousWeek = () => {
    setWeekStartDate(sub(weekStartDate, { weeks: 1 }));
  };

  const goToNextWeek = () => {
    setWeekStartDate(add(weekStartDate, { weeks: 1 }));
  };

  const resetAllVotes = () => {
    const weekKey = format(weekStartDate, 'yyyy-MM-dd');
    const weeklyData: WeeklyAvailability = {};
     [...MOCK_PLAYERS, CURRENT_USER_INFO].forEach(p => {
      weeklyData[p.id] = {};
    });
    availabilityStore.current.set(weekKey, weeklyData);
    loadWeekData(weekStartDate);
  };

  const addEvent = (event: Omit<ScheduledEvent, 'id'>) => {
    const weekKey = format(weekStartDate, 'yyyy-MM-dd');
    const newEvent = { ...event, id: `${weekKey}-${Date.now()}`};
    const updatedEvents = [...events, newEvent];
    eventStore.current.set(weekKey, updatedEvents);
    setEvents(updatedEvents);
  };


  if (!isClient || !currentUser) {
    return (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
    );
  }

  const allPlayers = [currentUser, ...players];
  const weekEnd = endOfWeek(weekStartDate, { weekStartsOn: 1 });
  const weekDisplay = `${format(weekStartDate, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
  const weekDates = eachDayOfInterval({ start: weekStartDate, end: weekEnd });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-4 bg-card rounded-lg border shadow-sm">
        <h2 className="text-lg font-semibold text-center sm:text-left">
          Schedule for Week of: <span className="text-primary font-bold">{weekDisplay}</span>
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous Week</span>
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextWeek}>
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next Week</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="my-availability" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-1 sm:h-10 sm:grid-cols-4">
          <TabsTrigger value="my-availability">My Availability</TabsTrigger>
          <TabsTrigger value="team-heatmap">Team Heatmap</TabsTrigger>
          <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
          <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="my-availability">
            <div className="my-4">
                <Button onClick={handleCopyPreviousWeek} variant="outline">
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Previous Week's Availability
                </Button>
            </div>
          <AvailabilityGrid 
            availability={currentUser.availability} 
            onAvailabilityChange={handleAvailabilityChange}
            weekDates={weekDates}
            events={events}
            timeSlots={timeSlots}
          />
        </TabsContent>
        <TabsContent value="team-heatmap">
          <HeatmapView players={allPlayers} weekDates={weekDates} events={events} timeSlots={timeSlots}/>
        </TabsContent>
        <TabsContent value="ai-tools">
          <AiTools players={allPlayers} />
        </TabsContent>
         <TabsContent value="admin">
          <AdminTools onResetAllVotes={resetAllVotes} onAddEvent={addEvent} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
