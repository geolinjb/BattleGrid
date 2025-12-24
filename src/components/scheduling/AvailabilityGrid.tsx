'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DAYS, TIME_SLOTS } from "@/lib/data";
import type { Availability, Day, TimeSlot } from "@/lib/types";
import { format } from "date-fns";

interface AvailabilityGridProps {
  availability: Availability;
  onAvailabilityChange: (newAvailability: Availability) => void;
  weekDates: Date[];
}

export function AvailabilityGrid({ availability, onAvailabilityChange, weekDates }: AvailabilityGridProps) {
  
  const handleToggle = (day: Day, time: TimeSlot) => {
    const newAvailability = JSON.parse(JSON.stringify(availability));
    if (!newAvailability[day]) {
      newAvailability[day] = {};
    }
    newAvailability[day][time] = !newAvailability[day][time];
    onAvailabilityChange(newAvailability);
  };

  return (
    <Card className="mt-4 shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline">Set Your Weekly Availability</CardTitle>
        <CardDescription>Click on a time slot to mark yourself as available.</CardDescription>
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
                    return (
                      <TableCell key={day} className="p-1 text-center">
                        <div 
                          className={`w-full h-10 flex items-center justify-center cursor-pointer rounded-md transition-colors border ${
                            isChecked 
                              ? 'bg-primary/90 border-primary hover:bg-primary' 
                              : 'bg-muted/30 border-transparent hover:bg-muted'
                          }`}
                          onClick={() => handleToggle(day, time)}
                          role="checkbox"
                          aria-checked={isChecked}
                          tabIndex={0}
                          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleToggle(day, time)}
                        >
                          {isChecked && <div className="w-3 h-3 bg-primary-foreground rounded-full" />}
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
