'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal training times based on team availability.
 *
 * It includes:
 * - suggestTrainingTimes - A function to trigger the AI-powered schedule suggestion flow.
 * - SuggestTrainingTimesInput - The input type for the suggestTrainingTimes function.
 * - SuggestTrainingTimesOutput - The output type for the suggestTrainingTimes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTrainingTimesInputSchema = z.object({
  availabilityData: z
    .string()
    .describe(
      'A stringified JSON representing the team availability data. Each key represents a player, and the value is an object with days of the week and timeslots as keys with boolean values indicating availability.'
    ),
});

export type SuggestTrainingTimesInput = z.infer<typeof SuggestTrainingTimesInputSchema>;

const SuggestTrainingTimesOutputSchema = z.object({
  suggestedTimes: z
    .string()
    .describe(
      'A string containing the AI-suggested optimal training times based on the provided availability data.'
    ),
  reasoning: z
    .string()
    .describe('The AI’s reasoning for the suggested training times.'),
});

export type SuggestTrainingTimesOutput = z.infer<typeof SuggestTrainingTimesOutputSchema>;

export async function suggestTrainingTimes(
  input: SuggestTrainingTimesInput
): Promise<SuggestTrainingTimesOutput> {
  return suggestTrainingTimesFlow(input);
}

const suggestTrainingTimesPrompt = ai.definePrompt({
  name: 'suggestTrainingTimesPrompt',
  input: {schema: SuggestTrainingTimesInputSchema},
  output: {schema: SuggestTrainingTimesOutputSchema},
  prompt: `You are an AI assistant designed to analyze team availability data and suggest the best training times.

  Analyze the following team availability data, provided as a JSON string:

  {{availabilityData}}

  Based on this data, suggest the optimal training times, considering maximizing attendance.
  Also explain your reasoning. Output the suggested times and reasoning in a clear and concise manner.
  `,
});

const suggestTrainingTimesFlow = ai.defineFlow(
  {
    name: 'suggestTrainingTimesFlow',
    inputSchema: SuggestTrainingTimesInputSchema,
    outputSchema: SuggestTrainingTimesOutputSchema,
  },
  async input => {
    const {output} = await suggestTrainingTimesPrompt(input);
    return output!;
  }
);
