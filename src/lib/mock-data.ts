import type { LandRecord, Submission } from './types';

export const initialRecords: LandRecord[] = [
  {
    id: 'rec1',
    ownerName: 'Alice Johnson',
    address: '123 Maple St, Springfield',
    parcelNumber: 'SP-123-456',
    area: 5.2,
    lastUpdated: '2023-10-26',
    documents: [{ name: 'Deed.pdf', url: '#' }],
  },
  {
    id: 'rec2',
    ownerName: 'Bob Williams',
    address: '456 Oak Ave, Shelbyville',
    parcelNumber: 'SH-789-012',
    area: 10.0,
    lastUpdated: '2023-09-15',
    documents: [{ name: 'Title.pdf', url: '#' }, { name: 'Survey.pdf', url: '#' }],
  },
  {
    id: 'rec3',
    ownerName: 'Charlie Brown',
    address: '789 Pine Ln, Capital City',
    parcelNumber: 'CC-345-678',
    area: 2.5,
    lastUpdated: '2024-01-05',
    documents: [{ name: 'Deed.pdf', url: '#' }],
  },
    {
    id: 'rec4',
    ownerName: 'Diana Prince',
    address: '101 W heroism Way, Themyscira',
    parcelNumber: 'TH-001-001',
    area: 100,
    lastUpdated: '2022-05-20',
    documents: [{ name: 'Royal_Decree.pdf', url: '#' }],
  },
];

export const initialSubmissions: Submission[] = [
  {
    id: 'sub1',
    ownerName: 'Edward Scissorhands',
    address: '999 Edward Lane, Burbank',
    parcelNumber: 'BK-101-202',
    area: 1.5,
    documents: 'Draft Deed, Survey Sketch',
    status: 'Pending',
    notes: 'Awaiting review from county clerk.',
  },
  {
    id: 'sub2',
    ownerName: 'Fiona Glenanne',
    address: '25 Burn Notice Rd, Miami',
    parcelNumber: 'MI-202-303',
    area: 0.8,
    documents: 'Application Form, Proof of Funds',
    status: 'Approved',
    verificationResult: {
      discrepancies: "None",
      missingInformation: "None",
      isComplete: true,
    },
    notes: 'Approved on 2024-02-15'
  },
    {
    id: 'sub3',
    ownerName: 'George Costanza',
    address: '1344 Queens Blvd, Queens',
    parcelNumber: 'QNS-404-505',
    area: 0.2,
    documents: 'Illegible napkin sketch',
    status: 'Rejected',
    verificationResult: {
      discrepancies: "Parcel number does not match city records. Owner name associated with another property.",
      missingInformation: "Official survey document, valid proof of ownership.",
      isComplete: false,
    },
    notes: 'Submitted documents are not valid. Please resubmit with proper documentation.',
  },
];
