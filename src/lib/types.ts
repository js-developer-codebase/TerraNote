export type LandRecordDocument = {
  name: string;
  url: string;
};

export type LandRecord = {
  id: string;
  ownerName: string;
  address: string;
  parcelNumber: string;
  area: number; // in acres
  lastUpdated: string;
  documents: LandRecordDocument[];
};

export type VerificationResult = {
  discrepancies: string;
  missingInformation: string;
  isComplete: boolean;
};

export type SubmissionStatus = 'Pending' | 'Approved' | 'Rejected' | 'Verifying' | 'Verified' | 'VerificationFailed';

export type Submission = {
  id: string;
  ownerName: string;
  address: string;
  parcelNumber: string;
  area: number;
  documents: string; 
  status: SubmissionStatus;
  verificationResult?: VerificationResult;
  notes?: string;
};
