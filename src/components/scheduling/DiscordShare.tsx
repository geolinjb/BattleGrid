'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { Player, Day, TimeSlot } from "@/lib/types";
import { Share2, Send } from "lucide-react";
import { DAYS } from "@/lib/data";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface DiscordShareProps {
  players: Player[];
  availabilityCounts: { [day: string]: { [time:string]: number } };
  timeSlots: TimeSlot[];
}

export function DiscordShare({ players, availabilityCounts, timeSlots }: DiscordShareProps) {
  const { toast } = useToast();
  const [webhookUrl, setWebhookUrl] = useState('');
  const [selectedDays, setSelectedDays] = useState<Day[]>([...DAYS]);

  const handleDayToggle = (day: Day) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, d]
    );
  };

  const generateMessage = () => {
    if (selectedDays.length === 0) {
      return "## ⚔️ **BattleGrid Schedule** ⚔️ ##\n\nPlease select at least one day to generate a report.";
    }

    const totalPlayers = players.length;
    const bestSlots: { day: string, time: string, count: number }[] = [];

    selectedDays.forEach(day => {
      timeSlots.forEach(time => {
        const count = availabilityCounts[day as Day]?.[time as TimeSlot] ?? 0;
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

    let message = `## ⚔️ **BattleGrid Schedule for ${selectedDays.join(', ')}** ⚔️ ##\n\n`;
    message += `**Optimal Training Slots (>${Math.floor(totalPlayers / 2)}/${totalPlayers} players):**\n`;

    if (bestSlots.length > 0) {
      bestSlots.slice(0, 5).forEach(slot => {
        message += `- **${slot.day} at ${slot.time}** (${slot.count}/${totalPlayers} available)\n`;
      });
    } else {
      message += "- No time slots with high availability found for the selected days.\n";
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
    return message;
  };

  const handleCopyToClipboard = () => {
    if (selectedDays.length === 0) {
        toast({
            variant: "destructive",
            title: "No days selected",
            description: "Please select at least one day.",
        });
        return;
    }
    const message = generateMessage();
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

  const handleSendToDiscord = async () => {
    if (!webhookUrl) {
      toast({
        variant: "destructive",
        title: "Missing Webhook URL",
        description: "Please enter your Discord webhook URL.",
      });
      return;
    }
     if (selectedDays.length === 0) {
        toast({
            variant: "destructive",
            title: "No days selected",
            description: "Please select at least one day.",
        });
        return;
    }

    const message = generateMessage();

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: message }),
      });

      if (response.ok) {
        toast({
          title: "Sent to Discord!",
          description: "The schedule summary has been posted to your channel.",
        });
      } else {
        throw new Error(`Server responded with ${response.status}`);
      }
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Failed to Send",
        description: "Could not send the message to Discord. Check the webhook URL and try again.",
      });
    }
  };


  return (
    <div className="w-full space-y-4">
        <div className="space-y-2">
            <p className="text-sm font-medium">Select days to include in the report:</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
                {DAYS.map(day => (
                    <div key={day} className="flex items-center space-x-2">
                        <Checkbox
                            id={`day-${day}`}
                            checked={selectedDays.includes(day)}
                            onCheckedChange={() => handleDayToggle(day)}
                        />
                        <Label htmlFor={`day-${day}`} className="cursor-pointer">{day}</Label>
                    </div>
                ))}
            </div>
        </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input 
          type="url"
          placeholder="Enter Discord Webhook URL"
          value={webhookUrl}
          onChange={(e) => setWebhookUrl(e.target.value)}
          className="bg-background"
        />
        <Button onClick={handleSendToDiscord} className="w-full sm:w-auto" variant="secondary">
          <Send className="mr-2 h-4 w-4" />
          Send to Discord
        </Button>
      </div>
      <Button onClick={handleCopyToClipboard} className="w-full" variant="outline">
        <Share2 className="mr-2 h-4 w-4" />
        Copy Discord Message
      </Button>
    </div>
  );
}
