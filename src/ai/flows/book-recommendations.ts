'use server';

/**
 * @fileOverview Recommends books to users based on their loan history and reading preferences.
 *
 * - getBookRecommendations - A function that generates book recommendations for a user.
 * - BookRecommendationsInput - The input type for the getBookRecommendations function.
 * - BookRecommendationsOutput - The return type for the getBookRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const BookRecommendationsInputSchema = z.object({
  userId: z.string().describe('The ID of the user to generate recommendations for.'),
});
export type BookRecommendationsInput = z.infer<typeof BookRecommendationsInputSchema>;

const BookRecommendationsOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      bookId: z.string().describe('The ID of the recommended book.'),
      title: z.string().describe('The title of the recommended book.'),
      author: z.string().describe('The author of the recommended book.'),
      reason: z.string().describe('Why this book is being recommended to the user.'),
    })
  ).describe('A list of recommended books for the user.'),
});
export type BookRecommendationsOutput = z.infer<typeof BookRecommendationsOutputSchema>;


const willUserEnjoyBookTool = ai.defineTool({
  name: 'willUserEnjoyBook',
  description: 'Determine if the user will enjoy the book based on their past history.',
  inputSchema: z.object({
    userId: z.string().describe('The ID of the user.'),
    bookId: z.string().describe('The ID of the book.'),
  }),
  outputSchema: z.boolean().describe('Whether the user will enjoy the book or not.'),
}, async (input) => {
  // TODO: Implement the logic to determine if the user will enjoy the book
  // based on their past history.
  console.log(`Checking if user ${input.userId} will enjoy book ${input.bookId}`);
  return true; // Placeholder implementation.
});

export async function getBookRecommendations(input: BookRecommendationsInput): Promise<BookRecommendationsOutput> {
  return bookRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'bookRecommendationsPrompt',
  input: {schema: BookRecommendationsInputSchema},
  output: {schema: BookRecommendationsOutputSchema},
  tools: [willUserEnjoyBookTool],
  prompt: `You are a librarian recommending books to users based on their past reading history.

  Based on the user's ID: {{{userId}}}, recommend books that the user will enjoy.  Use the willUserEnjoyBook tool to check before recommending.
  Explain your reasoning for each recommendation.
  `
});

const bookRecommendationsFlow = ai.defineFlow(
  {
    name: 'bookRecommendationsFlow',
    inputSchema: BookRecommendationsInputSchema,
    outputSchema: BookRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
