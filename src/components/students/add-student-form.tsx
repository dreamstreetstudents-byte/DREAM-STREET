'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ref, push, set, onValue, off } from 'firebase/database';
import { db } from '@/lib/firebase';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, PlusCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  membershipNumber: z.string().min(1, { message: 'Membership number is required.' }),
  batch: z.string({ required_error: 'Please select a batch.' }),
});

export default function AddStudentForm() {
  const [error, setError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [batches, setBatches] = useState<string[]>([]);
  const [newBatch, setNewBatch] = useState('');
  const [isAddBatchOpen, setAddBatchOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const batchesRef = ref(db, 'batches');
    const listener = onValue(batchesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setBatches(Object.values(data));
      } else {
        // Add some default batches if none exist
        const defaultBatches = ["2021-2025", "2022-2026", "2023-2027", "2024-2028"];
        defaultBatches.forEach(batch => {
          const newBatchRef = push(batchesRef);
          set(newBatchRef, batch);
        });
        setBatches(defaultBatches);
      }
    });
    return () => off(batchesRef, 'value', listener);
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      membershipNumber: '',
      batch: '',
    },
  });

  const handleAddBatch = async () => {
    if (newBatch.trim() === '') return;
    if (batches.includes(newBatch.trim())) {
      toast({
        title: 'Batch Exists',
        description: 'This batch already exists in the list.',
        variant: 'destructive',
      });
      return;
    }
    const batchesRef = ref(db, 'batches');
    const newBatchRef = push(batchesRef);
    await set(newBatchRef, newBatch.trim());
    setNewBatch('');
    setAddBatchOpen(false);
    toast({
      title: 'Batch Added',
      description: `"${newBatch.trim()}" has been added.`,
    });
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setFormLoading(true);
    setError(null);

    try {
      const studentsRef = ref(db, 'students');
      const newStudentRef = push(studentsRef);

      await set(newStudentRef, {
        ...values,
        id: newStudentRef.key,
      });

      toast({
        title: 'Student Added!',
        description: `"${values.name}" has been added to the system.`,
      });
      form.reset();
    } catch (err: any) {
      setError('Failed to add the student. Please try again.');
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student Name</FormLabel>
                <FormControl>
                  <Input placeholder="John Doe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="membershipNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Membership Number</FormLabel>
                <FormControl>
                  <Input placeholder="LIB-001" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch</FormLabel>
                <div className="flex gap-2">
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a batch" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {batches.map((batch) => (
                        <SelectItem key={batch} value={batch}>
                          {batch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Dialog open={isAddBatchOpen} onOpenChange={setAddBatchOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="icon" className="shrink-0" aria-label="Add new batch">
                        <PlusCircle />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add a New Batch</DialogTitle>
                      </DialogHeader>
                      <div className="flex items-center space-x-2">
                        <Input
                          placeholder="e.g., 2025-2029"
                          value={newBatch}
                          onChange={(e) => setNewBatch(e.target.value)}
                        />
                      </div>
                      <DialogFooter>
                        <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                        <Button onClick={handleAddBatch}>Add Batch</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={formLoading}>
            {formLoading ? 'Adding Student...' : 'Add Student'}
          </Button>
        </form>
      </Form>
    </>
  );
}
