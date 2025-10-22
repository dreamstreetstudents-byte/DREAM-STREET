'use client';

import { useState, useEffect } from 'react';
import { ref, onValue, off, remove, update } from 'firebase/database';
import { db } from '@/lib/firebase';
import type { Loan } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BookCheck, BookX } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function IssuedBooksList() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const loansRef = ref(db, 'loans');
    const listener = onValue(loansRef, (snapshot) => {
      const data = snapshot.val();
      const loansList: Loan[] = data ? Object.values(data).filter((loan: any) => !loan.returnedDate) : [];
      setLoans(loansList.sort((a, b) => parseISO(b.borrowedDate).getTime() - parseISO(a.borrowedDate).getTime()));
      setLoading(false);
    });

    return () => off(loansRef, 'value', listener);
  }, []);

  const handleReturnBook = async (loan: Loan) => {
    const loanRef = ref(db, `loans/${loan.id}`);
    const bookRef = ref(db, `books/${loan.bookId}`);

    try {
      // Update loan with returned date
      await update(loanRef, { returnedDate: formatISO(new Date()) });

      // Update book to be available again
      await update(bookRef, {
        isAvailable: true,
        loanId: null,
        borrowedBy: null,
      });

      toast({
        title: 'Book Returned',
        description: `"${loan.bookTitle}" has been marked as returned.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to process the book return.',
        variant: 'destructive',
      });
      console.error("Return book error: ", error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg">
        <BookCheck className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium">All Books Are In</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          No books are currently on loan.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Book Title</TableHead>
          <TableHead>Student Name</TableHead>
          <TableHead>Issued Date</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loans.map((loan) => (
          <TableRow key={loan.id}>
            <TableCell className="font-medium">{loan.bookTitle}</TableCell>
            <TableCell>{loan.studentName}</TableCell>
            <TableCell>{format(parseISO(loan.borrowedDate), 'MMM d, yyyy')}</TableCell>
            <TableCell>{format(parseISO(loan.dueDate), 'MMM d, yyyy')}</TableCell>
            <TableCell className="text-right">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm">Return</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Book Return</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to mark "{loan.bookTitle}" as returned by {loan.studentName}?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleReturnBook(loan)}>
                      Confirm Return
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
