'use server';

/**
 * @fileOverview Generates all Jeopardy categories and clues in a single API call.
 * This batched approach uses only 1 API request instead of 5 (one per category).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateGameCategoriesInputSchema = z.object({
  categoryNames: z
    .array(z.string())
    .min(1)
    .max(5)
    .describe('Array of category names to generate clues for (1-5 categories).'),
});

export type GenerateGameCategoriesInput = z.infer<typeof GenerateGameCategoriesInputSchema>;

const ClueSchema = z.object({
  clueText: z.string().describe('The clue text in the form of a statement that leads to the answer.'),
  answer: z.string().describe('The correct answer.'),
  value: z.number().describe('The dollar value (200, 400, 600, 800, or 1000).'),
  isDailyDouble: z.boolean().describe('Whether this clue is a Daily Double.'),
});

const CategorySchema = z.object({
  name: z.string().describe('The category name.'),
  clues: z.array(ClueSchema).length(5).describe('Exactly 5 clues for this category.'),
});

const GenerateGameCategoriesOutputSchema = z.object({
  categories: z.array(CategorySchema).describe('All generated categories with their clues.'),
});

export type GenerateGameCategoriesOutput = z.infer<typeof GenerateGameCategoriesOutputSchema>;

export async function generateGameCategories(
  input: GenerateGameCategoriesInput
): Promise<GenerateGameCategoriesOutput> {
  return generateGameCategoriesFlow(input);
}

const generateGameCategoriesPrompt = ai.definePrompt({
  name: 'generateGameCategoriesPrompt',
  input: {schema: GenerateGameCategoriesInputSchema},
  output: {schema: GenerateGameCategoriesOutputSchema},
  prompt: `You are a Jeopardy! game writer. Generate complete Jeopardy clues for ALL of the following categories in one response.

Categories to generate:
{{#each categoryNames}}
{{@index}}. {{this}}
{{/each}}

For EACH category, create exactly 5 clues with these requirements:
- Assign values: $200, $400, $600, $800, $1000 (easiest to hardest)
- Clues should be statements or facts that lead to the answer
- Answers should be concise and clear
- Make exactly ONE clue per category a Daily Double (usually $600, $800, or $1000)
- Ensure variety and interesting facts within each category
- Clues should be challenging but fair
- Make sure categories don't overlap in content

Return a JSON object with all categories and their clues.`,
});

const generateGameCategoriesFlow = ai.defineFlow(
  {
    name: 'generateGameCategoriesFlow',
    inputSchema: GenerateGameCategoriesInputSchema,
    outputSchema: GenerateGameCategoriesOutputSchema,
  },
  async input => {
    const {output} = await generateGameCategoriesPrompt(input);
    return output!;
  }
);
