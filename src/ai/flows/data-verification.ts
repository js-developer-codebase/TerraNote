// This file uses server-side code.
'use server';

/**
 * @fileOverview A data verification AI agent.
 *
 * - verifyLandRecord - A function that handles the land record verification process.
 * - VerifyLandRecordInput - The input type for the verifyLandRecord function.
 * - VerifyLandRecordOutput - The return type for the verifyLandRecord function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyLandRecordInputSchema = z.object({
  newRecord: z.string().describe('The new land record data to be verified.'),
  existingRecords: z
    .string()
    .describe('Existing land record data to cross-reference against.'),
});
export type VerifyLandRecordInput = z.infer<typeof VerifyLandRecordInputSchema>;

const VerifyLandRecordOutputSchema = z.object({
  discrepancies: z
    .string()
    .describe(
      'A summary of any discrepancies found between the new record and existing records.'
    ),
  missingInformation: z
    .string()
    .describe(
      'A summary of any missing information in the new record compared to existing records.'
    ),
  isComplete: z
    .boolean()
    .describe(
      'A boolean value indicating whether the new record is complete and accurate based on the verification process.'
    ),
});
export type VerifyLandRecordOutput = z.infer<typeof VerifyLandRecordOutputSchema>;

export async function verifyLandRecord(input: VerifyLandRecordInput): Promise<VerifyLandRecordOutput> {
  return verifyLandRecordFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyLandRecordPrompt',
  input: {schema: VerifyLandRecordInputSchema},
  output: {schema: VerifyLandRecordOutputSchema},
  prompt: `You are a data administrator responsible for verifying the accuracy and completeness of new land records against existing data.

You will receive a new land record and a set of existing land records.
Your task is to identify any discrepancies or missing information in the new record compared to the existing records.

New Land Record:
{{newRecord}}

Existing Land Records:
{{existingRecords}}

Based on your analysis, provide a summary of any discrepancies and missing information found. Also, determine if the new record is complete and accurate.

Discrepancies:
Missing Information:
Is Complete:`,
});

const verifyLandRecordFlow = ai.defineFlow(
  {
    name: 'verifyLandRecordFlow',
    inputSchema: VerifyLandRecordInputSchema,
    outputSchema: VerifyLandRecordOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
