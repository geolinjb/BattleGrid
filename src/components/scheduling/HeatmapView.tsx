'use client';

import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { DAYS } from "@/lib/data";
import type { Player, Day, TimeSlot, ScheduledEvent, EventType } from "@/lib/types";
import { DiscordShare } from "./DiscordShare";
import { useMemo, useState } from "react";
import { Users, Shield, Sword } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface HeatmapViewProps {
  players: Player[];
  weekDates: Date[];
  events: ScheduledEvent[];
  timeSlots: TimeSlot[];
}

interface SelectedSlot {
  day: Day;
  time: TimeSlot;
  players: Player[];
  event?: ScheduledEvent;
}

const EventIcon = ({type}: {type: EventType}) => {
  if (type === 'Tournament') return <Sword className="h-4 w-4 text-white/90" />;
  return <Shield className="h-4 w-4 text-white/90" />;
}

export function HeatmapView({ players, weekDates, events, timeSlots }: HeatmapViewProps) {
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlot | null>(null);

  const availabilityCounts = useMemo(() => {
    const counts: { [day: string]: { [time: string]: number } } = {};
    for (const day of DAYS) {
      counts[day] = {};
      for (const time of timeSlots) {
        counts[day as Day][time as TimeSlot] = players.filter(p => p.availability[day as Day]?.[time as TimeSlot]).length;
      }
    }
    return counts;
  }, [players, timeSlots]);

  const getEventForSlot = (day: Day, time: TimeSlot) => {
    return events.find(event => event.day === day && event.time === time);
  };

  const maxPlayers = players.length;

  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-muted/20';
    const intensity = Math.min(Math.floor((count / (Math.max(1, maxPlayers * 0.8))) * 5), 4);
    const colors = [
      'bg-cyan-950',
      'bg-cyan-800',
      'bg-cyan-700',
      'bg-cyan-600',
      'bg-cyan-500',
    ];
    return colors[intensity];
  };

  const handleCellClick = (day: Day, time: TimeSlot) => {
    const availablePlayers = players.filter(p => p.availability[day]?.[time]);
    const event = getEventForSlot(day, time);
    setSelectedSlot({ day, time, players: availablePlayers, event });
  };
  
  const scheduledEventsWithAttendees = useMemo(() => {
    return events.map(event => {
      const attendees = players.filter(p => p.availability[event.day]?.[event.time]);
      return { ...event, attendees };
    }).sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time));
  }, [events, players, timeSlots]);

  return (
      <>
        {scheduledEventsWithAttendees.length > 0 && (
            <Card className="mt-4 shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline">Scheduled Events</CardTitle>
                    <CardDescription>Players who have marked themselves as available for upcoming events.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {scheduledEventsWithAttendees.map(event => {
                        const progress = Math.min((event.attendees.length / event.minPlayers) * 100, 100);
                        return (
                            <div key={event.id} className="border p-4 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold">{event.title} - {event.day}, {event.time}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {event.attendees.length} / {event.minPlayers} players available.
                                        </p>
                                    </div>
                                </div>
                                <Progress value={progress} className="mt-2 h-2" />

                                {event.attendees.length > 0 ? (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {event.attendees.map(player => (
                                             <div key={player.id} className="flex items-center gap-2 bg-muted px-2 py-1 rounded-md">
                                                <Avatar className="h-6 w-6">
                                                    <AvatarImage src={`https://i.pravatar.cc/40?u=${player.id}`} alt={player.name} />
                                                    <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <span className="text-sm font-medium">{player.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground mt-2">No players available yet.</p>
                                )}
                            </div>
                        )
                    })}
                </CardContent>
            </Card>
        )}
        <Card className="mt-4 shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Team Availability Heatmap</CardTitle>
            <CardDescription>An overview of when the team is most available. Click on a cell to see who is available.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[8rem] sticky left-0 bg-card z-10">Time</TableHead>
                    {DAYS.map((day, index) => (
                      <TableHead key={day} className="text-center">
                        <div>{day}</div>
                        <div className="text-xs font-normal text-muted-foreground">{format(weekDates[index], 'd MMM')}</div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeSlots.map((time) => (
                    <TableRow key={time}>
                      <TableCell className="font-medium sticky left-0 bg-card z-10">{time}</TableCell>
                      {DAYS.map((day) => {
                        const count = availabilityCounts[day]?.[time] ?? 0;
                        const event = getEventForSlot(day as Day, time as TimeSlot);
                        return (
                          <TableCell key={day} className="p-1">
                            <div 
                              className={cn(`w-full h-10 flex flex-col items-center justify-center rounded-md text-xs font-bold text-white/90 transition-colors cursor-pointer text-center`, 
                                event ? 'bg-destructive/80' : getCellColor(count)
                              )}
                              onClick={() => handleCellClick(day as Day, time as TimeSlot)}
                            >
                              {event ? 
                                <>
                                  <EventIcon type={event.type} />
                                  <span className='truncate px-1'>{event.title}</span>
                                </>
                               : (count > 0 && count)}
                            </div>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">Total Players: {maxPlayers}</p>
              <div className="flex items-center gap-2">
                <span className="text-sm">Less Available</span>
                <div className="flex">
                  <div className="h-5 w-5 rounded-sm bg-cyan-950"></div>
                  <div className="h-5 w-5 rounded-sm bg-cyan-800"></div>
                  <div className="h-5 w-5 rounded-sm bg-cyan-700"></div>
                  <div className="h-5 w-5 rounded-sm bg-cyan-600"></div>
                  <div className="h-5 w-5 rounded-sm bg-cyan-500"></div>
                </div>
                <span className="text-sm">Most Available</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <DiscordShare players={players} availabilityCounts={availabilityCounts} timeSlots={timeSlots} />
          </CardFooter>

          {selectedSlot && (
            <Dialog open={!!selectedSlot} onOpenChange={(isOpen) => !isOpen && setSelectedSlot(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-headline flex items-center gap-2">
                    <Users className="text-primary" />
                    Available Players
                  </DialogTitle>
                   {selectedSlot.event && (
                    <h3 className="text-lg font-semibold">{selectedSlot.event.title}</h3>
                   )}
                  <DialogDescription>
                    {selectedSlot.players.length} of {maxPlayers} player(s) available for {selectedSlot.day} at {selectedSlot.time}.
                    {selectedSlot.event && ` (Min. ${selectedSlot.event.minPlayers} players needed)`}
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-60 overflow-y-auto pr-4">
                  {selectedSlot.players.length > 0 ? (
                    <ul className="space-y-3">
                      {selectedSlot.players.map(player => (
                        <li key={player.id} className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={`https://i.pravatar.cc/40?u=${player.id}`} alt={player.name} />
                            <AvatarFallback>{player.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{player.name}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No players are available at this time.</p>
                  )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setSelectedSlot(null)}>Close</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </Card>
      </>
  );
}
