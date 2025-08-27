// This file uses server-side code.
'use server';

import { verifyLandRecord } from '@/ai/flows/data-verification';
import type { LandRecord, Submission, VerificationResult } from '@/lib/types';

export async function runVerification(
  newRecordData: Omit<Submission, 'id' | 'status' | 'verificationResult'>,
  existingRecords: LandRecord[]
): Promise<VerificationResult> {
  try {
    const newRecord = `
      Owner: ${newRecordData.ownerName}
      Address: ${newRecordData.address}
      Parcel Number: ${newRecordData.parcelNumber}
      Area (acres): ${newRecordData.area}
      Submitted Documents: ${newRecordData.documents}
    `;

    const existing = JSON.stringify(
      existingRecords.map(r => ({
        ownerName: r.ownerName,
        address: r.address,
        parcelNumber: r.parcelNumber,
      })),
      null,
      2
    );

    const result = await verifyLandRecord({
      newRecord: newRecord,
      existingRecords: existing,
    });

    return result;
  } catch (error) {
    console.error('Verification failed:', error);
    throw new Error('Failed to verify land record.');
  }
}
