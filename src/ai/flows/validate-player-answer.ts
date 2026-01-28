'use server';

/**
 * @fileOverview This file defines a Genkit flow for validating player answers in a Jeopardy game using AI.
 *
 * The flow takes the correct answer, the player's answer, and the original clue as input.
 * It uses the Google AI Studio API to determine if the player's answer is correct and if it's phrased as a question.
 *
 * @interface ValidatePlayerAnswerInput - Defines the input schema for the validatePlayerAnswer function.
 * @interface ValidatePlayerAnswerOutput - Defines the output schema for the validatePlayerAnswer function.
 * @function validatePlayerAnswer - The main function that calls the validatePlayerAnswerFlow.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidatePlayerAnswerInputSchema = z.object({
  correctAnswer: z
    .string()
    .describe('The correct answer to the Jeopardy! clue.'),
  playerAnswer: z.string().describe('The player’s answer to the Jeopardy! clue.'),
  clueText: z.string().describe('The original Jeopardy! clue.'),
});

export type ValidatePlayerAnswerInput = z.infer<
  typeof ValidatePlayerAnswerInputSchema
>;

const ValidatePlayerAnswerOutputSchema = z.object({
  isCorrect: z
    .boolean()
    .describe(
      'Whether the player’s answer is correct, being lenient with spelling and accepting synonyms, but strict on facts.'
    ),
  isPhrasedAsQuestion: z
    .boolean()
    .describe('Whether the player’s answer is phrased as a question.'),
  feedback: z
    .string()
    .describe(
      'Feedback for the player, without giving away the answer. Should provide insight on whether the answer was close, or what the player missed.'
    ),
});

export type ValidatePlayerAnswerOutput = z.infer<
  typeof ValidatePlayerAnswerOutputSchema
>;

export async function validatePlayerAnswer(
  input: ValidatePlayerAnswerInput
): Promise<ValidatePlayerAnswerOutput> {
  return validatePlayerAnswerFlow(input);
}

const validatePlayerAnswerPrompt = ai.definePrompt({
  name: 'validatePlayerAnswerPrompt',
  input: {schema: ValidatePlayerAnswerInputSchema},
  output: {schema: ValidatePlayerAnswerOutputSchema},
  prompt: `You are an expert Jeopardy! judge. Given the correct answer, the player's answer, and the original clue, determine if the player's answer is correct and if it's phrased as a question.

Correct Answer: {{{correctAnswer}}}
Player's Answer: {{{playerAnswer}}}
Original Clue: {{{clueText}}}

Return a JSON object with the following format:
{
  "isCorrect": boolean, // Whether the player’s answer is correct, being lenient with spelling and accepting synonyms, but strict on facts.
  "isPhrasedAsQuestion": boolean, // Whether the player’s answer is phrased as a question.
  "feedback": string // Feedback for the player, without giving away the answer. Should provide insight on whether the answer was close, or what the player missed.
}
`,
});

const validatePlayerAnswerFlow = ai.defineFlow(
  {
    name: 'validatePlayerAnswerFlow',
    inputSchema: ValidatePlayerAnswerInputSchema,
    outputSchema: ValidatePlayerAnswerOutputSchema,
  },
  async input => {
    const {output} = await validatePlayerAnswerPrompt(input);
    return output!;
  }
);
