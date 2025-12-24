'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Wand2, Lightbulb } from 'lucide-react';
import type { Player } from '@/lib/types';
import { suggestTrainingTimes } from '@/ai/flows/ai-schedule-suggestions';
import { generateInitialSchedule } from '@/ai/flows/initial-schedule-from-prompt';
import { useToast } from '@/hooks/use-toast';

interface AiToolsProps {
  players: Player[];
}

export function AiTools({ players }: AiToolsProps) {
  const { toast } = useToast();
  const [suggestion, setSuggestion] = useState<{ suggestedTimes: string; reasoning: string } | null>(null);
  const [generatedSchedule, setGeneratedSchedule] = useState<string | null>(null);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  const [isLoadingGeneration, setIsLoadingGeneration] = useState(false);
  const [prompt, setPrompt] = useState('e.g., We are a semi-pro team. We need at least 3 training sessions per week, each 2 hours long. Focus on evening times after 6pm. Our main tank can only make it on Wednesdays and Fridays.');

  const handleGetSuggestion = async () => {
    setIsLoadingSuggestion(true);
    setSuggestion(null);
    try {
      const availabilityData: { [key: string]: any } = {};
      players.forEach(player => {
        availabilityData[player.name] = player.availability;
      });
      const result = await suggestTrainingTimes({ availabilityData: JSON.stringify(availabilityData) });
      setSuggestion(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'AI Suggestion Failed',
        description: 'Could not get suggestions from the AI. Please try again later.'
      });
    } finally {
      setIsLoadingSuggestion(false);
    }
  };
  
  const handleGenerateSchedule = async () => {
    if (!prompt) {
        toast({ variant: 'destructive', title: 'Prompt is empty', description: 'Please provide a prompt for the AI.'});
        return;
    }
    setIsLoadingGeneration(true);
    setGeneratedSchedule(null);
    try {
      const result = await generateInitialSchedule({ prompt });
      setGeneratedSchedule(result.schedule);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'AI Generation Failed',
        description: 'Could not generate a schedule. Please try again later.'
      });
    } finally {
      setIsLoadingGeneration(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 mt-4">
      <Card className="shadow-lg flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Lightbulb className="text-primary"/>
            AI Schedule Suggestions
          </CardTitle>
          <CardDescription>Let AI analyze your team's availability heatmap to find the most optimal training times.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          {isLoadingSuggestion && <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>}
          {suggestion && (
            <Alert>
              <Wand2 className="h-4 w-4" />
              <AlertTitle className="font-headline">AI Suggestion</AlertTitle>
              <AlertDescription className="mt-2 space-y-2">
                <div>
                  <h4 className="font-bold">Suggested Times:</h4>
                  <p>{suggestion.suggestedTimes}</p>
                </div>
                 <div>
                  <h4 className="font-bold">Reasoning:</h4>
                  <p>{suggestion.reasoning}</p>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGetSuggestion} disabled={isLoadingSuggestion} className="w-full">
            {isLoadingSuggestion ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : <>Get AI Suggestions</>}
          </Button>
        </CardFooter>
      </Card>
      
      <Card className="shadow-lg flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Wand2 className="text-primary"/>
            Generate Schedule from Prompt
          </CardTitle>
          <CardDescription>Describe your team's needs, and let AI generate a draft schedule for you.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 flex-grow">
          <Textarea 
            placeholder="Describe your team's needs..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={5}
          />
           {isLoadingGeneration && <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>}
          {generatedSchedule && (
             <Alert>
                <Wand2 className="h-4 w-4" />
                <AlertTitle className="font-headline">Generated Schedule</AlertTitle>
                <AlertDescription className="mt-2 whitespace-pre-wrap font-mono text-xs">
                    {generatedSchedule}
                </AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
            <Button onClick={handleGenerateSchedule} disabled={isLoadingGeneration} className="w-full">
                {isLoadingGeneration ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : <>Generate Schedule</>}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
