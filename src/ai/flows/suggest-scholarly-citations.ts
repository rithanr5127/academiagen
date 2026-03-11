'use server';
/**
 * @fileOverview This file implements an AI flow to suggest scholarly citations based on paper content and keywords.
 *
 * - suggestScholarlyCitations - A function that handles the scholarly citation suggestion process.
 * - SuggestScholarlyCitationsInput - The input type for the suggestScholarlyCitations function.
 * - SuggestScholarlyCitationsOutput - The return type for the suggestScholarlyCitations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CitationSchema = z.object({
  title: z.string().describe('The title of the scholarly article or paper.'),
  authors: z.array(z.string()).describe('An array of authors of the scholarly article.'),
  year: z.string().describe('The publication year of the scholarly article.'),
  doi: z.string().optional().describe('The Digital Object Identifier (DOI) for the article, if available.'),
  source: z.string().describe('The source of the citation (e.g., CrossRef, Semantic Scholar, arXiv).'),
  relevanceScore: z.number().optional().describe('A score indicating the relevance of the citation to the provided content, between 0 and 1.'),
});

const SuggestScholarlyCitationsInputSchema = z.object({
  paperContent: z.string().describe('The content of the research paper or a relevant section to suggest citations for.'),
  keywords: z.array(z.string()).describe('A list of keywords relevant to the research paper.'),
});
export type SuggestScholarlyCitationsInput = z.infer<typeof SuggestScholarlyCitationsInputSchema>;

const SuggestScholarlyCitationsOutputSchema = z.object({
  citations: z.array(CitationSchema).describe('An array of suggested scholarly citations.'),
});
export type SuggestScholarlyCitationsOutput = z.infer<typeof SuggestScholarlyCitationsOutputSchema>;

export async function suggestScholarlyCitations(
  input: SuggestScholarlyCitationsInput
): Promise<SuggestScholarlyCitationsOutput> {
  return suggestScholarlyCitationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestScholarlyCitationsPrompt',
  input: {
    schema: SuggestScholarlyCitationsInputSchema.extend({
      keywordString: z.string()
    })
  },
  output: {schema: SuggestScholarlyCitationsOutputSchema},
  prompt: `You are an expert academic research assistant. Your task is to suggest relevant scholarly citations based on the provided research paper content and keywords.

Only suggest citations from reputable academic sources such as CrossRef, Semantic Scholar, or arXiv. Do not invent citations or provide non-academic sources.

Provide at least 3-5 relevant citations, if possible.

Research Paper Content:
---
{{{paperContent}}}
---

Keywords: {{{keywordString}}}

Generate the output in the specified JSON format, including the title, authors, year, DOI (if known), and the source of the citation. For relevanceScore, provide a score between 0 and 1 indicating how relevant you believe the citation is to the provided content. If DOI is not directly known, you can omit it. If the source is not explicit, use 'Academic Database'.`,
});

const suggestScholarlyCitationsFlow = ai.defineFlow(
  {
    name: 'suggestScholarlyCitationsFlow',
    inputSchema: SuggestScholarlyCitationsInputSchema,
    outputSchema: SuggestScholarlyCitationsOutputSchema,
  },
  async input => {
    const {output} = await prompt({
      ...input,
      keywordString: input.keywords.join(', ')
    });
    return output!;
  }
);
