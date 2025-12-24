'use client';

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilityGrid } from './AvailabilityGrid';
import { HeatmapView } from './HeatmapView';
import { AiTools } from './AiTools';
import type { Player, Availability, Day, TimeSlot } from '@/lib/types';
import { MOCK_PLAYERS, CURRENT_USER_INFO, DAYS, TIME_SLOTS } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardHeader, CardContent } from '@/components/ui/card';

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

export function ScheduleManager() {
  const [isClient, setIsClient] = useState(false);
  const [currentUser, setCurrentUser] = useState<Player | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    const initialPlayers = MOCK_PLAYERS.map(p => ({ ...p, availability: generateRandomAvailability() }));
    setPlayers(initialPlayers);
    setCurrentUser({ ...CURRENT_USER_INFO, availability: generateRandomAvailability() });
    setIsClient(true);
  }, []);

  const handleAvailabilityChange = (newAvailability: Availability) => {
    if (currentUser) {
      setCurrentUser({ ...currentUser, availability: newAvailability });
    }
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

  return (
    <Tabs defaultValue="my-availability" className="w-full">
      <TabsList className="grid h-auto w-full grid-cols-1 sm:h-10 sm:grid-cols-3">
        <TabsTrigger value="my-availability">My Availability</TabsTrigger>
        <TabsTrigger value="team-heatmap">Team Heatmap</TabsTrigger>
        <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
      </TabsList>
      <TabsContent value="my-availability">
        <AvailabilityGrid 
          availability={currentUser.availability} 
          onAvailabilityChange={handleAvailabilityChange} 
        />
      </TabsContent>
      <TabsContent value="team-heatmap">
        <HeatmapView players={allPlayers} />
      </TabsContent>
      <TabsContent value="ai-tools">
        <AiTools players={allPlayers} />
      </TabsContent>
    </Tabs>
  );
}
