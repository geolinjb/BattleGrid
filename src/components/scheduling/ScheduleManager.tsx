'use client';

import React, { useState, useEffect } from 'react';
import { startOfWeek, endOfWeek, add, sub, format, eachDayOfInterval } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilityGrid } from './AvailabilityGrid';
import { HeatmapView } from './HeatmapView';
import { AiTools } from './AiTools';
import type { Player, Availability, Day, TimeSlot, WeeklyAvailability } from '@/lib/types';
import { MOCK_PLAYERS, CURRENT_USER_INFO, DAYS, TIME_SLOTS } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Copy } from 'lucide-react';

const generateRandomAvailability = (): Availability => {
  const availability: Availability = {};
  for (const day of DAYS) {
    availability[day as Day] = {};
    for (const time of TIME_SLOTS) {
      if (Math.random() > 0.5) {
        availability[day as Day]![time as TimeSlot] = true;
      }
    }
  }
  return availability;
};

// This function now simulates storing and retrieving availability by week.
// In a real app, this would interact with a database.
const getAvailabilityForWeek = (
  weekStartDate: Date,
  playerStore: React.MutableRefObject<Map<string, WeeklyAvailability>>
) => {
  const weekKey = format(weekStartDate, 'yyyy-MM-dd');
  if (!playerStore.current.has(weekKey)) {
    const weeklyData: WeeklyAvailability = {};
    [...MOCK_PLAYERS, CURRENT_USER_INFO].forEach(p => {
      weeklyData[p.id] = generateRandomAvailability();
    });
    playerStore.current.set(weekKey, weeklyData);
  }
  return playerStore.current.get(weekKey)!;
};


export function ScheduleManager() {
  const [isClient, setIsClient] = useState(false);
  const [weekStartDate, setWeekStartDate] = useState(new Date());

  // In a real app, this would be a database. We use a ref to persist data across re-renders.
  const availabilityStore = React.useRef(new Map<string, WeeklyAvailability>());

  const [players, setPlayers] = useState<Player[]>([]);
  const [currentUser, setCurrentUser] = useState<Player | null>(null);

  useEffect(() => {
    // Set start of week on initial client render
    setWeekStartDate(startOfWeek(new Date(), { weekStartsOn: 1 }));
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const weeklyData = getAvailabilityForWeek(weekStartDate, availabilityStore);
    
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

  }, [weekStartDate, isClient]);

  const handleAvailabilityChange = (newAvailability: Availability) => {
    if (currentUser) {
      const updatedUser = { ...currentUser, availability: newAvailability };
      setCurrentUser(updatedUser);

      // Update the store
      const weekKey = format(weekStartDate, 'yyyy-MM-dd');
      const weeklyData = availabilityStore.current.get(weekKey) || {};
      weeklyData[currentUser.id] = newAvailability;
      availabilityStore.current.set(weekKey, weeklyData);

      // Update players state to reflect the change in the heatmap
      setPlayers(players.map(p => p.id === currentUser.id ? updatedUser : p));
    }
  };

  const handleCopyPreviousWeek = () => {
    if (!currentUser) return;
    const previousWeekStartDate = sub(weekStartDate, { weeks: 1 });
    const prevWeekKey = format(previousWeekStartDate, 'yyyy-MM-dd');

    if (availabilityStore.current.has(prevWeekKey)) {
        const previousWeekData = availabilityStore.current.get(prevWeekKey)!;
        const previousAvailability = previousWeekData[currentUser.id];
        if (previousAvailability) {
            handleAvailabilityChange(previousAvailability);
        }
    }
  };
  
  const goToPreviousWeek = () => {
    setWeekStartDate(sub(weekStartDate, { weeks: 1 }));
  };

  const goToNextWeek = () => {
    setWeekStartDate(add(weekStartDate, { weeks: 1 }));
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
        <TabsList className="grid h-auto w-full grid-cols-1 sm:h-10 sm:grid-cols-3">
          <TabsTrigger value="my-availability">My Availability</TabsTrigger>
          <TabsTrigger value="team-heatmap">Team Heatmap</TabsTrigger>
          <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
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
          />
        </TabsContent>
        <TabsContent value="team-heatmap">
          <HeatmapView players={allPlayers} weekDates={weekDates}/>
        </TabsContent>
        <TabsContent value="ai-tools">
          <AiTools players={allPlayers} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
