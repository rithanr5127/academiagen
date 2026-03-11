'use server';
/**
 * @fileOverview A Genkit flow for generating structured academic research papers.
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
});

export type GenerateResearchPaperInput = z.infer<typeof GenerateResearchPaperInputSchema>;

const GenerateResearchPaperOutputSchema = z.object({
  abstract: z.string().describe('A concise summary of the research paper.'),
  introduction: z.string().describe('An introduction outlining the research problem, background, and objectives.'),
  literatureReview: z.string().describe('A review of existing literature relevant to the research topic.'),
  methodology: z.string().describe('A description of the research design, methods, and data collection.'),
  results: z.string().describe('A presentation of the findings from the research.'),
  discussion: z.string().describe('An interpretation and analysis of the results, discussing implications and limitations.'),
  conclusion: z.string().describe('A summary of the main findings and concluding remarks.'),
  references: z.string().describe('A list of references formatted as plain text. These can be placeholder or illustrative for the draft.'),
});

export type GenerateResearchPaperOutput = z.infer<typeof GenerateResearchPaperOutputSchema>;

export async function generateResearchPaper(
  input: GenerateResearchPaperInput
): Promise<GenerateResearchPaperOutput> {
  return generateResearchPaperFlow(input);
}

const generateResearchPaperPrompt = ai.definePrompt({
  name: 'generateResearchPaperPrompt',
  input: { schema: GenerateResearchPaperInputSchema },
  output: { schema: GenerateResearchPaperOutputSchema },
  prompt: `You are an expert academic researcher and writer tasked with generating a structured research paper.

Generate a comprehensive academic paper based on the following details:

Topic: {{{topic}}}
Research Field: {{{researchField}}}
Academic Level: {{{academicLevel}}}
Desired Length: {{{length}}} (aim for a detailed, appropriate length for the academic level)

{{#if keywords}}
Keywords: {{#each keywords}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}

Your output MUST be a structured JSON object with the following top-level keys:
- 'abstract': A concise summary of the entire paper.
- 'introduction': Introduce the topic, provide background, state the problem, and outline the paper's objectives/scope.
- 'literatureReview': Conduct a thorough review of relevant existing literature, identifying key theories, previous research, and gaps.
- 'methodology': Describe the research design, participants/materials, data collection procedures, and data analysis methods.
- 'results': Present the findings clearly and objectively. If no specific data is provided, generate plausible or illustrative results.
- 'discussion': Interpret the results, discuss their implications, compare with existing literature, and acknowledge limitations.
- 'conclusion': Summarize the main points, reiterate key findings, and suggest future research directions.
- 'references': Provide a placeholder or illustrative list of academic references in a common style (e.g., APA), demonstrating how this section would look.

Maintain a formal, objective, and scholarly tone throughout the paper. Ensure logical flow between sections. Focus on creating a coherent and well-structured draft.`,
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
      throw new Error('Failed to generate research paper output.');
    }
    return output;
  }
);
