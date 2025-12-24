'use client';

import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DAYS, TIME_SLOTS } from "@/lib/data";
import type { Player, Day, TimeSlot } from "@/lib/types";
import { DiscordShare } from "./DiscordShare";
import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { format } from "date-fns";

interface HeatmapViewProps {
  players: Player[];
  weekDates: Date[];
}

interface SelectedSlot {
  day: Day;
  time: TimeSlot;
  players: Player[];
}

export function HeatmapView({ players, weekDates }: HeatmapViewProps) {
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlot | null>(null);

  const availabilityCounts = useMemo(() => {
    const counts: { [day: string]: { [time: string]: number } } = {};
    for (const day of DAYS) {
      counts[day] = {};
      for (const time of TIME_SLOTS) {
        counts[day][time] = players.filter(p => p.availability[day as Day]?.[time as TimeSlot]).length;
      }
    }
    return counts;
  }, [players]);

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
    setSelectedSlot({ day, time, players: availablePlayers });
  };

  return (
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
              {TIME_SLOTS.map((time) => (
                <TableRow key={time}>
                  <TableCell className="font-medium sticky left-0 bg-card z-10">{time}</TableCell>
                  {DAYS.map((day) => {
                    const count = availabilityCounts[day]?.[time] ?? 0;
                    return (
                      <TableCell key={day} className="p-1">
                        <div 
                          className={`w-full h-10 flex items-center justify-center rounded-md text-sm font-bold text-white/90 transition-colors cursor-pointer ${getCellColor(count)}`}
                          onClick={() => handleCellClick(day as Day, time as TimeSlot)}
                        >
                          {count > 0 && count}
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
        <DiscordShare players={players} availabilityCounts={availabilityCounts} />
      </CardFooter>

      {selectedSlot && (
         <Dialog open={!!selectedSlot} onOpenChange={(isOpen) => !isOpen && setSelectedSlot(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-headline flex items-center gap-2">
                <Users className="text-primary" />
                Available Players
              </DialogTitle>
              <DialogDescription>
                {selectedSlot.players.length} player(s) available for {selectedSlot.day} at {selectedSlot.time}.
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
  );
}
