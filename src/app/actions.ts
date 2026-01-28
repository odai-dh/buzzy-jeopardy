"use server";

import { validatePlayerAnswer } from "@/ai/flows/validate-player-answer";
import type { ValidatePlayerAnswerInput, ValidatePlayerAnswerOutput } from "@/ai/flows/validate-player-answer";
import { generateCategoryClues } from "@/ai/flows/generate-category-clues";
import type { GenerateCategoryCluesInput, GenerateCategoryCluesOutput } from "@/ai/flows/generate-category-clues";

export async function validatePlayerAnswerAction(
  input: ValidatePlayerAnswerInput
): Promise<ValidatePlayerAnswerOutput> {
  try {
    const result = await validatePlayerAnswer(input);
    return result;
  } catch (error) {
    console.error("Error in validatePlayerAnswerAction:", error);
    // Return a default error structure
    return {
      isCorrect: false,
      isPhrasedAsQuestion: false,
      feedback: "An error occurred while validating the answer with AI. Please judge manually.",
    };
  }
}

export async function generateCategoryCluesAction(
  input: GenerateCategoryCluesInput
): Promise<GenerateCategoryCluesOutput> {
  try {
    const result = await generateCategoryClues(input);
    return result;
  } catch (error) {
    console.error("Error in generateCategoryCluesAction:", error);
    throw new Error("Failed to generate clues with AI. Please try again or use manual entry.");
  }
}
