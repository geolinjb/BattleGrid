'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DAYS } from "@/lib/data";
import type { Availability, Day, TimeSlot, ScheduledEvent, EventType } from "@/lib/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Sword, Shield, CheckCircle2 } from "lucide-react";

interface AvailabilityGridProps {
  availability: Availability;
  onAvailabilityChange: (newAvailability: Availability) => void;
  weekDates: Date[];
  events: ScheduledEvent[];
  timeSlots: TimeSlot[];
}

const EventIcon = ({type}: {type: EventType}) => {
  if (type === 'Tournament') return <Sword className="h-4 w-4" />;
  return <Shield className="h-4 w-4" />;
}

export function AvailabilityGrid({ availability, onAvailabilityChange, weekDates, events, timeSlots }: AvailabilityGridProps) {
  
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
  
  const handleDaySelectToggle = (day: Day) => {
    const newAvailability = JSON.parse(JSON.stringify(availability));
    const allSelected = timeSlots.every(time => newAvailability[day]?.[time]);
    
    if (!newAvailability[day]) {
      newAvailability[day] = {};
    }

    timeSlots.forEach(time => {
      newAvailability[day][time] = !allSelected;
    });

    onAvailabilityChange(newAvailability);
  };

  const handleTimeSelectToggle = (time: TimeSlot) => {
    const newAvailability = JSON.parse(JSON.stringify(availability));
    const allSelected = DAYS.every(day => newAvailability[day]?.[time]);

    DAYS.forEach(day => {
      if (!newAvailability[day]) {
        newAvailability[day] = {};
      }
      newAvailability[day][time] = !allSelected;
    });
    
    onAvailabilityChange(newAvailability);
  };

  return (
    <Card className="mt-4 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Set Your Weekly Availability</CardTitle>
        <CardDescription>Click on a time slot to mark yourself as available. You can also click on day or time headers to select entire columns or rows at once.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table className="min-w-[600px]">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[8rem] sticky left-0 bg-card z-10">Time</TableHead>
                {DAYS.map((day, index) => (
                  <TableHead 
                    key={day} 
                    className="text-center cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => handleDaySelectToggle(day)}
                    title={`Click to select/deselect all slots for ${day}`}
                  >
                    <div>{day}</div>
                    <div className="text-xs font-normal text-muted-foreground">{format(weekDates[index], 'd MMM')}</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeSlots.map((time) => (
                <TableRow key={time}>
                  <TableCell 
                    className="font-medium sticky left-0 bg-card z-10 cursor-pointer hover:bg-muted transition-colors"
                    onClick={() => handleTimeSelectToggle(time)}
                    title={`Click to select/deselect ${time} for all days`}
                  >
                      {time}
                  </TableCell>
                  {DAYS.map((day) => {
                    const isChecked = availability[day]?.[time] ?? false;
                    const event = getEventForSlot(day, time);
                    
                    return (
                      <TableCell key={day} className="p-1 text-center">
                        <div 
                          className={cn(`w-full min-h-10 flex items-center justify-center cursor-pointer rounded-md transition-colors border relative p-1`,
                            {
                              'bg-primary/90 border-primary hover:bg-primary': isChecked && !event,
                              'bg-muted/30 border-transparent hover:bg-muted': !isChecked && !event,
                              'bg-destructive/80 border-destructive text-destructive-foreground': event && !isChecked,
                              'bg-green-600 border-green-500 text-white': event && isChecked,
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
                            <div className="flex flex-col items-center justify-center gap-1 text-center">
                               <EventIcon type={event.type} />
                               <span className="text-xs font-bold leading-tight">{event.title}</span>
                               {isChecked && <CheckCircle2 className="h-4 w-4" />}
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
