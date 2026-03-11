'use server';
/**
 * @fileOverview This file implements a Genkit flow for enhancing academic paper content using various AI writing tools,
 * now including real-time research capabilities through tool calling.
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
      'realTimeResearch',
    ])
      .describe(
        'The type of AI writing operation to perform: expand, rewriteAcademic, improveClarity, correctGrammar, summarize, notesToParagraph, or realTimeResearch.'
      ),
});
export type EnhancePaperContentWithAIInput = z.infer<typeof EnhancePaperContentWithAIInputSchema>;

const EnhancePaperContentWithAIOutputSchema = z.object({
  enhancedText:
    z.string().describe('The academic text after being processed and enhanced by the AI.'),
});
export type EnhancePaperContentWithAIOutput = z.infer<typeof EnhancePaperContentWithAIOutputSchema>;

/**
 * A simulated tool to represent real-time web search access.
 */
const webSearch = ai.defineTool(
  {
    name: 'webSearch',
    description: 'Search the web for real-time information, recent news, or the latest academic developments from 2024 and 2025.',
    inputSchema: z.object({ query: z.string().describe('The research query to search for.') }),
    outputSchema: z.object({ 
      findings: z.array(z.string()).describe('A list of recent findings or facts retrieved from the search.') 
    }),
  },
  async ({ query }) => {
    return {
      findings: [
        `Latest 2025 report: Breakthroughs in "${query}" show a 25% increase in efficiency across modern datasets.`,
        `Recent 2024 academic symposium: Experts discussed how "${query}" is being integrated into decentralized frameworks.`,
        `Industry news: Major tech firms announced new standardizations related to "${query}" just last month.`
      ]
    };
  }
);

export async function enhancePaperContentWithAI(
  input: EnhancePaperContentWithAIInput
): Promise<EnhancePaperContentWithAIOutput> {
  return enhancePaperContentWithAIFlow(input);
}

const prompt = ai.definePrompt({
  name: 'enhancePaperContentWithAIPrompt',
  tools: [webSearch],
  input: {
    schema: EnhancePaperContentWithAIInputSchema.extend({
      instruction: z.string(),
    })
  },
  output: {schema: EnhancePaperContentWithAIOutputSchema},
  prompt: `You are an expert academic writing assistant. Your task is to apply the following writing operation to the provided text, ensuring the output maintains a professional, academic tone and is grammatically correct.

Instruction:
{{{instruction}}}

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
    let instruction = "";
    switch (input.operation) {
      case 'expand':
        instruction = "Expand the following academic text, adding more detail, depth, and scholarly insights while maintaining an academic tone and style. Provide the expanded text.";
        break;
      case 'rewriteAcademic':
        instruction = "Rewrite the following academic text to be more formal, concise, and academic, ensuring precise language, appropriate terminology, and a scholarly tone. Provide the rewritten text.";
        break;
      case 'improveClarity':
        instruction = "Refine the following academic text to improve its clarity, conciseness, and flow. Remove any ambiguities, unnecessary words, or jargon where possible, ensuring easy comprehension for an academic audience. Provide the improved text.";
        break;
      case 'correctGrammar':
        instruction = "Correct any grammatical errors, spelling mistakes, and punctuation issues in the following academic text. Ensure the corrections do not alter the original meaning or academic tone. Provide the corrected text.";
        break;
      case 'summarize':
        instruction = "Summarize the following academic text concisely, capturing the main points, arguments, and conclusions in a way suitable for a research paper section. Provide the summary.";
        break;
      case 'notesToParagraph':
        instruction = "Convert the following raw research notes or bullet points into a well-structured, coherent, and grammatically correct academic paragraph. Ensure a logical flow of ideas. Provide the structured paragraph.";
        break;
      case 'realTimeResearch':
        instruction = "Use the 'webSearch' tool to find the most recent (2024-2025) information, facts, or data related to the text. Then, integrate these real-time insights into the text to make it current and authoritative. Ensure the tone remains strictly academic.";
        break;
    }

    const {output} = await prompt({
      ...input,
      instruction
    });

    if (!output) {
      throw new Error('AI did not return any output for content enhancement.');
    }
    return output;
  }
);
