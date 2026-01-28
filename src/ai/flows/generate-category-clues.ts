'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating Jeopardy clues for a category.
 *
 * The flow takes a category name and generates 5 clues with answers, values, and daily double suggestions.
 *
 * @interface GenerateCategoryCluesInput - Defines the input schema
 * @interface GenerateCategoryCluesOutput - Defines the output schema
 * @function generateCategoryClues - The main function that calls the flow
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCategoryCluesInputSchema = z.object({
  categoryName: z
    .string()
    .describe('The name of the Jeopardy category to generate clues for.'),
});

export type GenerateCategoryCluesInput = z.infer<
  typeof GenerateCategoryCluesInputSchema
>;

const ClueSchema = z.object({
  clueText: z.string().describe('The clue text in the form of a statement or question that leads to the answer.'),
  answer: z.string().describe('The correct answer, preferably as it would be phrased in Jeopardy (as a question).'),
  value: z.number().describe('The dollar value of the clue (200, 400, 600, 800, or 1000).'),
  isDailyDouble: z.boolean().describe('Whether this clue should be a Daily Double. Only one clue per category should be a Daily Double, typically the higher value ones.'),
});

const GenerateCategoryCluesOutputSchema = z.object({
  clues: z.array(ClueSchema).length(5).describe('Exactly 5 Jeopardy clues for this category, with values 200, 400, 600, 800, and 1000.'),
});

export type GenerateCategoryCluesOutput = z.infer<
  typeof GenerateCategoryCluesOutputSchema
>;

export async function generateCategoryClues(
  input: GenerateCategoryCluesInput
): Promise<GenerateCategoryCluesOutput> {
  return generateCategoryCluesFlow(input);
}

const generateCategoryCluesPrompt = ai.definePrompt({
  name: 'generateCategoryCluesPrompt',
  input: {schema: GenerateCategoryCluesInputSchema},
  output: {schema: GenerateCategoryCluesOutputSchema},
  prompt: `You are a Jeopardy! game writer. Generate exactly 5 high-quality Jeopardy clues for the category: "{{{categoryName}}}".

Requirements:
- Create 5 clues with increasing difficulty
- Assign values: 200, 400, 600, 800, 1000 (easiest to hardest)
- Clues should be statements or facts that lead to the answer
- Answers should be concise and clear
- Make ONE clue a Daily Double (usually one of the higher-value clues like 600, 800, or 1000)
- Ensure variety and interesting facts within the category
- Clues should be challenging but fair

Return a JSON object with the clues array.`,
});

const generateCategoryCluesFlow = ai.defineFlow(
  {
    name: 'generateCategoryCluesFlow',
    inputSchema: GenerateCategoryCluesInputSchema,
    outputSchema: GenerateCategoryCluesOutputSchema,
  },
  async input => {
    const {output} = await generateCategoryCluesPrompt(input);
    return output!;
  }
);
