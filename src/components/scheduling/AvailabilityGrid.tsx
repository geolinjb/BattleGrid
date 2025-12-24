'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DAYS, TIME_SLOTS } from "@/lib/data";
import type { Availability, Day, TimeSlot, ScheduledEvent, EventType } from "@/lib/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Sword, Shield } from "lucide-react";

interface AvailabilityGridProps {
  availability: Availability;
  onAvailabilityChange: (newAvailability: Availability) => void;
  weekDates: Date[];
  events: ScheduledEvent[];
}

const EventIcon = ({type}: {type: EventType}) => {
  if (type === 'Tournament') return <Sword className="h-4 w-4 text-destructive-foreground" />;
  return <Shield className="h-4 w-4 text-destructive-foreground" />;
}

export function AvailabilityGrid({ availability, onAvailabilityChange, weekDates, events }: AvailabilityGridProps) {
  
  const handleToggle = (day: Day, time: TimeSlot) => {
    const newAvailability = JSON.parse(JSON.stringify(availability));
    if (!newAvailability[day]) {
      newAvailability[day] = {};
    }
    newAvailability[day][time] = !newAvailability[day][time];
    onAvailabilityChange(newAvailability);
  };

  const getEventForSlot = (day: Day, time: TimeSlot) => {
    return events.find(event => event.day === day && event.time === time);
  };

  return (
    <Card className="mt-4 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Set Your Weekly Availability</CardTitle>
        <CardDescription>Click on a time slot to mark yourself as available. Scheduled events are highlighted.</CardDescription>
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
                    const isChecked = availability[day]?.[time] ?? false;
                    const event = getEventForSlot(day, time);
                    
                    return (
                      <TableCell key={day} className="p-1 text-center">
                        <div 
                          className={cn(`w-full h-10 flex items-center justify-center cursor-pointer rounded-md transition-colors border relative`,
                            {
                              'bg-primary/90 border-primary hover:bg-primary': isChecked && !event,
                              'bg-muted/30 border-transparent hover:bg-muted': !isChecked && !event,
                              'bg-destructive/80 border-destructive hover:bg-destructive': event,
                            }
                          )}
                          onClick={() => handleToggle(day, time)}
                          role="checkbox"
                          aria-checked={isChecked}
                          tabIndex={0}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleToggle(day, time)}
                        >
                          {isChecked && !event && <div className="w-3 h-3 bg-primary-foreground rounded-full" />}
                          {event && (
                            <div className="flex flex-col items-center justify-center text-destructive-foreground">
                               <EventIcon type={event.type} />
                               {isChecked && <div className="absolute top-1 right-1 w-2 h-2 bg-green-400 rounded-full border-2 border-destructive" />}
                            </div>
                          )}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
