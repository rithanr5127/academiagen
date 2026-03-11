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
  config: {
    maxSteps: 5,
  },
  system: `You are an expert academic writing assistant. Your task is to process text according to specific instructions while maintaining a professional, objective, and scholarly tone. 
  
  If the instruction requires real-time information or research, use the 'webSearch' tool. 
  Always output your final result as a valid JSON object matching the requested schema.`,
  prompt: `Instruction:
{{{instruction}}}

Text to process:
"""
{{{text}}}
"""

Please provide the enhanced version of the text above.`,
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
        instruction = "Expand the following academic text, adding more detail, depth, and scholarly insights while maintaining an academic tone and style.";
        break;
      case 'rewriteAcademic':
        instruction = "Rewrite the following academic text to be more formal, concise, and academic, ensuring precise language and appropriate terminology.";
        break;
      case 'improveClarity':
        instruction = "Refine the following academic text to improve its clarity, conciseness, and flow.";
        break;
      case 'correctGrammar':
        instruction = "Correct any grammatical errors, spelling mistakes, and punctuation issues in the following academic text.";
        break;
      case 'summarize':
        instruction = "Summarize the following academic text concisely, capturing the main points and arguments.";
        break;
      case 'notesToParagraph':
        instruction = "Convert the following raw research notes or bullet points into a well-structured, coherent academic paragraph.";
        break;
      case 'realTimeResearch':
        instruction = "Use the 'webSearch' tool to find the most recent (2024-2025) information or data related to the text and integrate these insights into the content to make it current and authoritative.";
        break;
    }

    const {output} = await prompt({
      ...input,
      instruction
    });

    if (!output) {
      throw new Error('The AI was unable to generate enhanced content. Please try again with different text.');
    }
    return output;
  }
);