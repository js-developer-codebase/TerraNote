'use client';

import * as React from 'react';
import { initialRecords, initialSubmissions } from '@/lib/mock-data';
import type { LandRecord, Submission, SubmissionStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Landmark, PlusCircle, Search, User, MapPin, Square, Calendar, FileText, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { SubmissionForm } from './submission-form';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export default function LandRecordsDashboard() {
  const [records, setRecords] = React.useState<LandRecord[]>(initialRecords);
  const [submissions, setSubmissions] = React.useState<Submission[]>(initialSubmissions);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const { toast } = useToast();

  const filteredRecords = records.filter(
    (record) =>
      record.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.parcelNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddSubmission = (newSubmissionData: Omit<Submission, 'id' | 'status'>) => {
    const newSubmission: Submission = {
      ...newSubmissionData,
      id: `sub${Date.now()}`,
      status: 'Pending',
    };
    setSubmissions(prev => [newSubmission, ...prev]);
    toast({
      title: "Submission Received",
      description: "Your land record has been submitted for approval.",
    });
  };
  
  const handleUpdateSubmission = (updatedSubmission: Submission) => {
    setSubmissions(prev => prev.map(s => s.id === updatedSubmission.id ? updatedSubmission : s));
  };

  const handleApproveSubmission = (submissionId: string) => {
    const submission = submissions.find(s => s.id === submissionId);
    if (submission) {
      const newRecord: LandRecord = {
        id: `rec${Date.now()}`,
        ownerName: submission.ownerName,
        address: submission.address,
        parcelNumber: submission.parcelNumber,
        area: submission.area,
        lastUpdated: new Date().toISOString().split('T')[0],
        documents: [{ name: 'Submitted Documents', url: '#' }], // Simplified
      };
      setRecords(prev => [newRecord, ...prev]);
      setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, status: 'Approved' } : s));
      toast({
        title: "Submission Approved",
        description: `Record for ${submission.parcelNumber} has been added to the registry.`,
      });
    }
  };

  const handleRejectSubmission = (submissionId: string) => {
    setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, status: 'Rejected' } : s));
    toast({
        title: "Submission Rejected",
        variant: "destructive",
        description: `The submission has been rejected.`,
    });
  };
  
  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'Pending':
        return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case 'Approved':
        return <Badge className="bg-green-600 text-white hover:bg-green-700"><CheckCircle2 className="mr-1 h-3 w-3" />Approved</Badge>;
      case 'Rejected':
        return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Rejected</Badge>;
      case 'Verifying':
        return <Badge variant="outline"><Loader2 className="mr-1 h-3 w-3 animate-spin" />Verifying</Badge>;
      case 'Verified':
        return <Badge className="bg-blue-500 text-white hover:bg-blue-600"><CheckCircle2 className="mr-1 h-3 w-3" />Verified</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  }

  return (
    <div className="container mx-auto p-4 md:p-8 font-headline">
      <header className="flex flex-col md:flex-row items-center justify-between mb-8">
        <div className="flex items-center gap-3 mb-4 md:mb-0">
          <Landmark className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-4xl font-bold text-primary">TerraNote</h1>
            <p className="text-muted-foreground">Land Record Management System</p>
          </div>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <PlusCircle className="mr-2 h-5 w-5" />
          Submit New Record
        </Button>
      </header>

      <SubmissionForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)}
        onAddSubmission={handleAddSubmission}
        onUpdateSubmission={handleUpdateSubmission}
        existingRecords={records}
      />

      <Tabs defaultValue="records">
        <TabsList>
          <TabsTrigger value="records">All Records</TabsTrigger>
          <TabsTrigger value="submissions">
            Submissions <Badge className="ml-2">{submissions.length}</Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="records" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Land Registry</CardTitle>
              <CardDescription>Browse and search through all registered land records.</CardDescription>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by owner, address, or parcel number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full md:w-1/2 lg:w-1/3"
                />
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Owner</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Parcel Number</TableHead>
                    <TableHead className="text-right">Area (Acres)</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground"/>{record.ownerName}</TableCell>
                      <TableCell><div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-muted-foreground"/>{record.address}</div></TableCell>
                      <TableCell>{record.parcelNumber}</TableCell>
                      <TableCell className="text-right">{record.area.toFixed(2)}</TableCell>
                      <TableCell><div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground"/>{record.lastUpdated}</div></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="submissions" className="mt-4">
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {submissions.map((sub) => (
                <Card key={sub.id} className={cn("flex flex-col", sub.status === 'Approved' && 'bg-green-50 dark:bg-green-900/20', sub.status === 'Rejected' && 'bg-red-50 dark:bg-red-900/20' )}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="font-bold text-lg">{sub.parcelNumber}</CardTitle>
                      {getStatusBadge(sub.status)}
                    </div>
                    <CardDescription>{sub.address}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow space-y-3">
                    <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-muted-foreground"/>{sub.ownerName}</div>
                    <div className="flex items-center gap-2 text-sm"><Square className="h-4 w-4 text-muted-foreground"/>{sub.area} acres</div>
                    <div className="flex items-start gap-2 text-sm"><FileText className="h-4 w-4 text-muted-foreground mt-1"/>
                        <p className="text-muted-foreground italic flex-1">{sub.documents}</p>
                    </div>

                    {sub.verificationResult && (
                      <div className="border-t pt-3 mt-3 space-y-2 text-sm">
                        <p className="font-semibold">Verification Summary:</p>
                        <p><strong className="text-destructive">Discrepancies:</strong> {sub.verificationResult.discrepancies}</p>
                        <p><strong className="text-amber-600">Missing Info:</strong> {sub.verificationResult.missingInformation}</p>
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    {sub.status === 'Verified' && (
                        <Button className="w-full bg-accent hover:bg-accent/90" onClick={() => handleApproveSubmission(sub.id)}>
                            <CheckCircle2 className="mr-2 h-4 w-4"/>Approve
                        </Button>
                    )}
                    {sub.status === 'Pending' && (
                      <>
                        <Button className="w-full" onClick={() => handleApproveSubmission(sub.id)}>
                            <CheckCircle2 className="mr-2 h-4 w-4"/>Approve
                        </Button>
                        <Button variant="destructive" className="w-full" onClick={() => handleRejectSubmission(sub.id)}>
                            <XCircle className="mr-2 h-4 w-4"/>Reject
                        </Button>
                      </>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
