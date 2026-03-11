'use server';
/**
 * @fileOverview This file implements a Genkit flow for enhancing academic paper content using various AI writing tools.
 *
 * - enhancePaperContentWithAI - A function that orchestrates the AI-powered text enhancement process.
 * - EnhancePaperContentWithAIInput - The input type for the enhancePaperContentWithAI function.
 * - EnhancePaperContentWithAIOutput - The return type for the enhancePaperContentWithAI function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnhancePaperContentWithAIInputSchema = z.object({
  text: z.string().describe('The academic text content to be enhanced.'),
  operation:
    z.enum([
      'expand',
      'rewriteAcademic',
      'improveClarity',
      'correctGrammar',
      'summarize',
      'notesToParagraph',
    ])
      .describe(
        'The type of AI writing operation to perform: expand, rewriteAcademic, improveClarity, correctGrammar, summarize, or notesToParagraph.'
      ),
});
export type EnhancePaperContentWithAIInput = z.infer<typeof EnhancePaperContentWithAIInputSchema>;

const EnhancePaperContentWithAIOutputSchema = z.object({
  enhancedText:
    z.string().describe('The academic text after being processed and enhanced by the AI.'),
});
export type EnhancePaperContentWithAIOutput = z.infer<typeof EnhancePaperContentWithAIOutputSchema>;

export async function enhancePaperContentWithAI(
  input: EnhancePaperContentWithAIInput
): Promise<EnhancePaperContentWithAIOutput> {
  return enhancePaperContentWithAIFlow(input);
}

const prompt = ai.definePrompt({
  name: 'enhancePaperContentWithAIPrompt',
  input: {schema: EnhancePaperContentWithAIInputSchema},
  output: {schema: EnhancePaperContentWithAIOutputSchema},
  prompt: `You are an expert academic writing assistant. Your task is to apply the specified writing operation to the provided text, ensuring the output maintains a professional, academic tone and is grammatically correct.

Instruction for operation '{{{operation}}}':

{{#if (eq operation 'expand')}}
  Expand the following academic text, adding more detail, depth, and scholarly insights while maintaining an academic tone and style. Provide the expanded text.
{{/if}}
{{#if (eq operation 'rewriteAcademic')}}
  Rewrite the following academic text to be more formal, concise, and academic, ensuring precise language, appropriate terminology, and a scholarly tone. Provide the rewritten text.
{{/if}}
{{#if (eq operation 'improveClarity')}}
  Refine the following academic text to improve its clarity, conciseness, and flow. Remove any ambiguities, unnecessary words, or jargon where possible, ensuring easy comprehension for an academic audience. Provide the improved text.
{{/if}}
{{#if (eq operation 'correctGrammar')}}
  Correct any grammatical errors, spelling mistakes, and punctuation issues in the following academic text. Ensure the corrections do not alter the original meaning or academic tone. Provide the corrected text.
{{/if}}
{{#if (eq operation 'summarize')}}
  Summarize the following academic text concisely, capturing the main points, arguments, and conclusions in a way suitable for a research paper section. Provide the summary.
{{/if}}
{{#if (eq operation 'notesToParagraph')}}
  Convert the following raw research notes or bullet points into a well-structured, coherent, and grammatically correct academic paragraph. Ensure a logical flow of ideas. Provide the structured paragraph.
{{/if}}

Text to process:
"""
{{{text}}}
"""

Output ONLY the enhanced text based on the instruction, directly in the 'enhancedText' field of a JSON object.`,
});

const enhancePaperContentWithAIFlow = ai.defineFlow(
  {
    name: 'enhancePaperContentWithAIFlow',
    inputSchema: EnhancePaperContentWithAIInputSchema,
    outputSchema: EnhancePaperContentWithAIOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI did not return any output for content enhancement.');
    }
    return output;
  }
);
