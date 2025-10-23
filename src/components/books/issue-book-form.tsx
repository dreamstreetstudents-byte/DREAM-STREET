'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ref, onValue, off, push, set, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { add } from 'date-fns';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from 'lucide-react';
import type { Student, Book } from '@/lib/types';

const formSchema = z.object({
  studentId: z.string({ required_error: 'Please select a student.' }),
  bookId: z.string({ required_error: 'Please select a book.' }),
});

export default function IssueBookForm({ selectedBookId: initialBookId }: { selectedBookId?: string }) {
  const [error, setError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const studentsRef = ref(db, 'students');
    const studentsListener = onValue(studentsRef, (snapshot) => {
      const data = snapshot.val();
      setStudents(data ? Object.values(data) : []);
    });

    const booksRef = ref(db, 'books');
    const booksListener = onValue(booksRef, (snapshot) => {
      const data = snapshot.val();
      const booksList: Book[] = data ? Object.values(data) : [];
      setAllBooks(booksList);
      setAvailableBooks(booksList.filter(book => book.isAvailable));
    });

    return () => {
      off(studentsRef, 'value', studentsListener);
      off(booksRef, 'value', booksListener);
    };
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: '',
      bookId: initialBookId || '',
    },
  });
  
  useEffect(() => {
    if (initialBookId) {
      form.setValue('bookId', initialBookId);
    }
  }, [initialBookId, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setFormLoading(true);
    setError(null);
    try {
      const student = students.find(s => s.id === values.studentId);
      const book = allBooks.find(b => b.id === values.bookId);

      if (!student || !book) {
        throw new Error("Selected student or book not found.");
      }

      const loansRef = ref(db, 'loans');
      const newLoanRef = push(loansRef);
      const loanId = newLoanRef.key;

      if (!loanId) {
        throw new Error("Could not generate a loan ID.");
      }

      const borrowedDate = new Date();
      const dueDate = add(borrowedDate, { weeks: 2 });

      // Create new loan record
      await set(newLoanRef, {
        id: loanId,
        studentId: student.id,
        studentName: student.name,
        bookId: book.id,
        bookTitle: book.title,
        borrowedDate: borrowedDate.toISOString(),
        dueDate: dueDate.toISOString(),
      });

      // Update book status
      const bookRef = ref(db, `books/${book.id}`);
      await update(bookRef, {
        isAvailable: false,
        borrowedBy: student.id,
        loanId: loanId,
      });

      toast({
        title: 'Book Issued!',
        description: `"${book.title}" has been issued to ${student.name}.`,
      });
      router.push('/reports');

    } catch (err: any) {
      setError(err.message || 'Failed to issue the book. Please try again.');
      console.error(err);
    } finally {
      setFormLoading(false);
    }
  };

  const booksForSelect = initialBookId
    ? allBooks.filter(b => b.isAvailable || b.id === initialBookId)
    : availableBooks;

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
                      <SelectValue placeholder="Select a student to issue the book to" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {students.length > 0 ? (
                      students.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name} ({student.membershipNumber})
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="loading" disabled>Loading students...</SelectItem>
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
                <FormLabel>Book</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={!!initialBookId}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an available book" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {booksForSelect.length > 0 ? (
                      booksForSelect.map((book) => (
                        <SelectItem key={book.id} value={book.id}>
                          {book.title}
                        </SelectItem>
                      ))
                    ) : (
                       <SelectItem value="loading" disabled>No available books</SelectItem>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={formLoading}>
            {formLoading ? 'Issuing Book...' : 'Issue Book'}
          </Button>
        </form>
      </Form>
    </>
  );
}
