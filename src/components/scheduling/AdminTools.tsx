'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { DAYS, TIME_SLOTS } from "@/lib/data";
import type { Day, TimeSlot, EventType, ScheduledEvent } from "@/lib/types";
import { Trash2, PlusCircle } from 'lucide-react';

interface AdminToolsProps {
  onResetAllVotes: () => void;
  onAddEvent: (event: Omit<ScheduledEvent, 'id'>) => void;
}

export function AdminTools({ onResetAllVotes, onAddEvent }: AdminToolsProps) {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [day, setDay] = useState<Day>('Monday');
  const [time, setTime] = useState<TimeSlot>('6:00pm');
  const [type, setType] = useState<EventType>('Training');
  const [minPlayers, setMinPlayers] = useState(1);

  const handleAddEvent = () => {
    if (!title || !day || !time || !type || !minPlayers) {
      toast({
        variant: "destructive",
        title: "Missing fields",
        description: "Please fill out all fields to add an event.",
      });
      return;
    }
    onAddEvent({ title, day, time, type, minPlayers });
    toast({
      title: "Event Added",
      description: `${title} has been added to the schedule.`,
    });
    // Reset form
    setTitle('');
    setMinPlayers(1);
  };
  
  const handleMinPlayerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setMinPlayers(isNaN(value) ? 0 : value);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 mt-4">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <PlusCircle className="text-primary"/>
            Custom Scheduler
          </CardTitle>
          <CardDescription>
            Schedule new training sessions or tournaments for the current week.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="event-title">Event Title</Label>
            <Input id="event-title" placeholder="e.g., Raid Practice" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="event-day">Day</Label>
              <Select value={day} onValueChange={(v) => setDay(v as Day)}>
                <SelectTrigger id="event-day">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-time">Time</Label>
               <Select value={time} onValueChange={(v) => setTime(v as TimeSlot)}>
                <SelectTrigger id="event-time">
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
           <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="event-type">Type</Label>
                <Select value={type} onValueChange={(v) => setType(v as EventType)}>
                    <SelectTrigger id="event-type">
                    <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Training">Training</SelectItem>
                        <SelectItem value="Tournament">Tournament</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="min-players">Min. Players</Label>
              <Input id="min-players" type="number" min="1" value={minPlayers} onChange={handleMinPlayerChange} />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAddEvent} className="w-full">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Event
          </Button>
        </CardFooter>
      </Card>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Trash2 className="text-destructive" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Use these actions with caution. They can permanently alter data.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">This will clear all availability votes from all players for the currently selected week. This action cannot be undone.</p>
        </CardContent>
        <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full">
                <Trash2 className="mr-2 h-4 w-4" /> Reset All Votes for this Week
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all
                  availability data for the current week for all users.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => {
                  onResetAllVotes();
                  toast({ title: "Votes Reset", description: "All availability for the week has been cleared."});
                }}>
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}
