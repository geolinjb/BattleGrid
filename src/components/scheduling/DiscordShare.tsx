'use client';

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Player, Day, TimeSlot } from "@/lib/types";
import { Share2 } from "lucide-react";
import { DAYS } from "@/lib/data";

interface DiscordShareProps {
  players: Player[];
  availabilityCounts: { [day: string]: { [time:string]: number } };
  timeSlots: TimeSlot[];
}

export function DiscordShare({ players, availabilityCounts, timeSlots }: DiscordShareProps) {
  const { toast } = useToast();

  const handleCopyToClipboard = () => {
    const totalPlayers = players.length;
    const bestSlots: { day: string, time: string, count: number }[] = [];

    DAYS.forEach(day => {
      timeSlots.forEach(time => {
        const count = availabilityCounts[day][time];
        if (count > totalPlayers / 2) { 
          bestSlots.push({ day, time, count });
        }
      });
    });

    bestSlots.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      if (a.day !== b.day) return DAYS.indexOf(a.day as Day) - DAYS.indexOf(b.day as Day);
      return timeSlots.indexOf(a.time as TimeSlot) - timeSlots.indexOf(b.time as TimeSlot);
    });

    let message = "## ⚔️ **BattleGrid Schedule** ⚔️ ##\n\n";
    message += `**Optimal Training Slots (>${Math.floor(totalPlayers / 2)}/${totalPlayers} players):**\n`;

    if (bestSlots.length > 0) {
      bestSlots.slice(0, 5).forEach(slot => {
        message += `- **${slot.day} at ${slot.time}** (${slot.count}/${totalPlayers} available)\n`;
      });
    } else {
      message += "- No time slots with high availability found.\n";
    }

    message += "\n**Players Available for Top Slot:**\n";
    if (bestSlots.length > 0) {
        const topSlot = bestSlots[0];
        const availablePlayers = players
            .filter(p => p.availability[topSlot.day as Day]?.[topSlot.time as TimeSlot])
            .map(p => p.name)
            .join(', ');
        message += `*For ${topSlot.day} at ${topSlot.time}*: ${availablePlayers || 'None'}\n`;
    } else {
        message += `*N/A*\n`;
    }

    navigator.clipboard.writeText(message).then(() => {
      toast({
        title: "Copied to Clipboard!",
        description: "Discord-ready schedule message is ready to be pasted.",
      });
    }).catch(err => {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not copy to clipboard.",
      });
    });
  };

  return (
    <Button onClick={handleCopyToClipboard} className="w-full sm:w-auto ml-auto" variant="outline">
      <Share2 className="mr-2 h-4 w-4" />
      Copy Discord Message
    </Button>
  );
}
