'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { runVerification } from '@/app/actions';
import type { LandRecord, Submission, VerificationResult } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ScanSearch, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  ownerName: z.string().min(2, { message: "Owner name must be at least 2 characters." }),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  parcelNumber: z.string().regex(/^[A-Z]{2}-\d{3}-\d{3}$/, { message: "Parcel number must be in XX-000-000 format." }),
  area: z.coerce.number().positive({ message: "Area must be a positive number." }),
  documents: z.string().min(10, { message: "Please list the documents you are submitting." }),
});

type SubmissionFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onAddSubmission: (submission: Omit<Submission, 'id' | 'status'>) => void;
  onUpdateSubmission: (submission: Submission) => void;
  existingRecords: LandRecord[];
};

export function SubmissionForm({ isOpen, onClose, onAddSubmission, onUpdateSubmission, existingRecords }: SubmissionFormProps) {
  const [verificationState, setVerificationState] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [verificationResult, setVerificationResult] = React.useState<VerificationResult | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ownerName: '',
      address: '',
      parcelNumber: '',
      area: 0,
      documents: '',
    },
  });

  const handleVerify = async (values: z.infer<typeof formSchema>) => {
    setVerificationState('loading');
    setVerificationResult(null);
    try {
      const result = await runVerification(values, existingRecords);
      setVerificationResult(result);
      setVerificationState('success');
      toast({
        title: "Verification Complete",
        description: "AI analysis is complete. Please review the results.",
      });
    } catch (error) {
      setVerificationState('error');
       toast({
        title: "Verification Failed",
        description: "Could not run AI verification. Please try again.",
        variant: "destructive"
      });
    }
  };
  
  const onSubmit = (values: z.infer<typeof formSchema>) => {
    onAddSubmission({
        ...values,
        verificationResult: verificationResult ?? undefined,
    });
    resetForm();
  };
  
  const resetForm = () => {
    form.reset();
    setVerificationState('idle');
    setVerificationResult(null);
    onClose();
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && resetForm()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Submit Land Record</SheetTitle>
          <SheetDescription>
            Fill out the form below to submit a new land record for verification and approval.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form className="space-y-6 py-6">
            <FormField
              control={form.control}
              name="ownerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Owner Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Property Address</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 123 Main St, Anytown" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="parcelNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Parcel Number</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., AA-123-456" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="area"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Area (in acres)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="documents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>List of Submitted Documents</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Copy of the deed, latest survey report, title insurance policy"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {verificationState === 'idle' && (
                <Button type="button" onClick={form.handleSubmit(handleVerify)} className="w-full">
                    <ScanSearch className="mr-2 h-4 w-4" />
                    Verify Data with AI
                </Button>
            )}

            {verificationState === 'loading' && (
                <Button disabled className="w-full">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                </Button>
            )}

            {verificationState === 'error' && (
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>
                    AI verification failed. Please try again.
                    <Button type="button" variant="link" onClick={form.handleSubmit(handleVerify)}>Retry</Button>
                    </AlertDescription>
                </Alert>
            )}

            {verificationState === 'success' && verificationResult && (
              <div className="space-y-4">
                <Alert variant={verificationResult.isComplete ? "default" : "destructive"} className={verificationResult.isComplete ? "border-green-300 bg-green-50 dark:bg-green-900/20" : ""}>
                  <Sparkles className="h-4 w-4" />
                  <AlertTitle>AI Verification Results</AlertTitle>
                  <AlertDescription className="space-y-2">
                    {!verificationResult.isComplete && <p className="font-semibold">Issues found. Please review before submitting.</p>}
                     <p><strong>Discrepancies:</strong> {verificationResult.discrepancies}</p>
                     <p><strong>Missing Information:</strong> {verificationResult.missingInformation}</p>
                     <p><strong>AI suggests complete:</strong> {verificationResult.isComplete ? 'Yes' : 'No'}</p>
                  </AlertDescription>
                </Alert>
                <Button type="button" onClick={form.handleSubmit(onSubmit)} className="w-full bg-accent hover:bg-accent/90">
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Submit for Approval
                </Button>
              </div>
            )}
          </form>
        </Form>
        <SheetFooter>
            <Button variant="outline" onClick={resetForm} className="w-full mt-4">Cancel</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
