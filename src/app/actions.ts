"use server";

import { validatePlayerAnswer } from "@/ai/flows/validate-player-answer";
import type { ValidatePlayerAnswerInput, ValidatePlayerAnswerOutput } from "@/ai/flows/validate-player-answer";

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
