'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ref, onValue, off, push, set, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import type { Student, Book } from '@/lib/types';
import { addDays, formatISO } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

const formSchema = z.object({
  studentId: z.string({ required_error: 'Please select a student.' }),
  bookId: z.string({ required_error: 'Please select a book.' }),
});

export default function IssueBookForm() {
  const [error, setError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const studentsRef = ref(db, 'students');
    const booksRef = ref(db, 'books');

    const studentsListener = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val();
      const studentList: Student[] = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setStudents(studentList);
      if (availableBooks.length > 0) setDataLoading(false);
    });

    const booksListener = onValue(booksRef, (snapshot) => {
      const data = snapshot.val();
      const bookList: Book[] = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setAvailableBooks(bookList.filter(book => book.isAvailable));
      if (students.length > 0 || !data) setDataLoading(false);
    });

    return () => {
      off(studentsRef, 'value', studentsListener);
      off(booksRef, 'value', booksListener);
    };
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setFormLoading(true);
    setError(null);

    try {
      const student = students.find(s => s.id === values.studentId);
      const book = availableBooks.find(b => b.id === values.bookId);

      if (!student || !book) {
        throw new Error('Selected student or book not found.');
      }

      const loansRef = ref(db, 'loans');
      const newLoanRef = push(loansRef);
      const loanId = newLoanRef.key;
      const borrowedDate = new Date();
      const dueDate = addDays(borrowedDate, 14); // 2-week loan period

      const newLoan = {
        id: loanId,
        studentId: student.id,
        studentName: student.name,
        bookId: book.id,
        bookTitle: book.title,
        borrowedDate: formatISO(borrowedDate),
        dueDate: formatISO(dueDate),
      };

      // Create new loan record
      await set(newLoanRef, newLoan);

      // Update book status
      const bookRef = ref(db, `books/${book.id}`);
      await update(bookRef, {
        isAvailable: false,
        loanId: loanId,
        borrowedBy: student.id
      });
      
      toast({
        title: 'Book Issued!',
        description: `"${book.title}" has been issued to ${student.name}.`,
      });
      form.reset();
    } catch (err: any) {
      setError('Failed to issue the book. Please try again.');
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };
  
  if (dataLoading) {
    return (
        <div className="space-y-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
    );
  }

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
            name="studentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {students.length === 0 ? (
                        <SelectItem value="-" disabled>No students found</SelectItem>
                    ) : (
                        students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name} ({student.membershipNumber})
                        </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bookId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Available Book</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a book" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                     {availableBooks.length === 0 ? (
                        <SelectItem value="-" disabled>No available books</SelectItem>
                    ) : (
                        availableBooks.map((book) => (
                        <SelectItem key={book.id} value={book.id}>
                          {book.title}
                        </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={formLoading || students.length === 0 || availableBooks.length === 0}>
            {formLoading ? 'Issuing Book...' : 'Issue Book'}
          </Button>
        </form>
      </Form>
    </>
  );
}
