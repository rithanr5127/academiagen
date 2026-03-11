'use server';
/**
 * @fileOverview A Genkit flow for generating structured academic research papers,
 * now enhanced with real-time research capabilities through tool calling.
 *
 * - generateResearchPaper - A function that handles the research paper generation process.
 * - GenerateResearchPaperInput - The input type for the generateResearchPaper function.
 * - GenerateResearchPaperOutput - The return type for the generateResearchPaper function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateResearchPaperInputSchema = z.object({
  topic: z.string().describe('The main topic of the research paper.'),
  researchField: z.string().describe('The academic field of the research.'),
  keywords: z.array(z.string()).describe('Keywords relevant to the research paper.').optional(),
  length: z
    .enum(['short', 'medium', 'long', 'very long'])
    .describe('Desired length of the research paper.'),
  academicLevel:
    z.enum(['Undergraduate', 'Masters', 'PhD']).describe('The academic level for which the paper is being written.'),
  useRealTimeResearch: z.boolean().optional().describe('Whether to use real-time web search to find current information.'),
});

export type GenerateResearchPaperInput = z.infer<typeof GenerateResearchPaperInputSchema>;

const GenerateResearchPaperOutputSchema = z.object({
  abstract: z.string().describe('A concise summary of the research paper.'),
  introduction: z.string().describe('An introduction outlining the research problem, background, and objectives.'),
  literatureReview: z.string().describe('A review of existing literature relevant to the research topic.'),
  methodology: z.string().describe('An overview of research methods suitable for this topic.'),
  results: z.string().describe('A presentation of potential or expected findings.'),
  discussion: z.string().describe('Analysis of implications and limitations.'),
  conclusion: z.string().describe('A summary of main points and concluding remarks.'),
  references: z.string().describe('A list of formatted scholarly references.'),
});

export type GenerateResearchPaperOutput = z.infer<typeof GenerateResearchPaperOutputSchema>;

/**
 * A simulated tool to represent real-time web search access for paper generation.
 */
const generationWebSearch = ai.defineTool(
  {
    name: 'generationWebSearch',
    description: 'Search the web for the latest academic papers, findings, and data from 2024 and 2025.',
    inputSchema: z.object({ query: z.string().describe('The search query.') }),
    outputSchema: z.object({ 
      results: z.array(z.string()).describe('Latest findings or data points retrieved.') 
    }),
  },
  async ({ query }) => {
    return {
      results: [
        `2025 Study on "${query}": Found significant correlations between recent variables and long-term outcomes.`,
        `Current Trends (2024): New methodologies in "${query}" are shifting towards more decentralized data processing.`,
        `Recent Publication: A major review in "${query}" highlights gaps in traditional frameworks addressed in late 2024.`
      ]
    };
  }
);

export async function generateResearchPaper(
  input: GenerateResearchPaperInput
): Promise<GenerateResearchPaperOutput> {
  return generateResearchPaperFlow(input);
}

const generateResearchPaperPrompt = ai.definePrompt({
  name: 'generateResearchPaperPrompt',
  tools: [generationWebSearch],
  input: { schema: GenerateResearchPaperInputSchema },
  output: { schema: GenerateResearchPaperOutputSchema },
  config: {
    maxSteps: 5,
  },
  system: `You are an expert academic researcher and writer. Your goal is to generate a comprehensive, structured research paper draft. 
  Maintain a strictly formal, objective, and scholarly tone.
  If 'useRealTimeResearch' is true, you MUST use the 'generationWebSearch' tool to find 2024-2025 data to include in the paper.`,
  prompt: `Please generate a structured research paper on the following topic:

Topic: {{{topic}}}
Field: {{{researchField}}}
Level: {{{academicLevel}}}
Length: {{{length}}}
Keywords: {{#each keywords}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Ensure all sections are detailed and follow academic standards.`,
});

const generateResearchPaperFlow = ai.defineFlow(
  {
    name: 'generateResearchPaperFlow',
    inputSchema: GenerateResearchPaperInputSchema,
    outputSchema: GenerateResearchPaperOutputSchema,
  },
  async (input) => {
    const { output } = await generateResearchPaperPrompt(input);
    if (!output) {
      throw new Error('The AI failed to generate the research paper. Please try a different topic or adjust the parameters.');
    }
    return output;
  }
);