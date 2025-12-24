'use server';

/**
 * @fileOverview An AI agent that generates an initial training schedule based on a prompt.
 *
 * - generateInitialSchedule - A function that generates the initial training schedule.
 * - GenerateInitialScheduleInput - The input type for the generateInitialSchedule function.
 * - GenerateInitialScheduleOutput - The return type for the generateInitialSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialScheduleInputSchema = z.object({
  prompt: z.string().describe('A detailed description of the team preferences, constraints, and requirements for the training schedule.'),
});
export type GenerateInitialScheduleInput = z.infer<typeof GenerateInitialScheduleInputSchema>;

const GenerateInitialScheduleOutputSchema = z.object({
  schedule: z.string().describe('The generated training schedule for the week, formatted for easy interpretation.'),
});
export type GenerateInitialScheduleOutput = z.infer<typeof GenerateInitialScheduleOutputSchema>;

export async function generateInitialSchedule(input: GenerateInitialScheduleInput): Promise<GenerateInitialScheduleOutput> {
  return generateInitialScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInitialSchedulePrompt',
  input: {schema: GenerateInitialScheduleInputSchema},
  output: {schema: GenerateInitialScheduleOutputSchema},
  prompt: `You are an AI assistant that helps team admins generate initial training schedules based on their preferences, constraints, and requirements.

  Based on the following description, generate a training schedule for the week. Format the schedule in a clear and concise manner.

  Description: {{{prompt}}}
  `,
});

const generateInitialScheduleFlow = ai.defineFlow(
  {
    name: 'generateInitialScheduleFlow',
    inputSchema: GenerateInitialScheduleInputSchema,
    outputSchema: GenerateInitialScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
